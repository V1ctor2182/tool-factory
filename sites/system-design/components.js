const fmtRate = v => !isFinite(v) ? '∞' : v >= 1e6 ? (v / 1e6).toFixed(1) + 'M/s' : v >= 1e4 ? (v / 1e3).toFixed(1) + 'k/s' : v >= 1e3 ? (v / 1e3).toFixed(2) + 'k/s' : v >= 100 ? v.toFixed(0) + '/s' : v.toFixed(1) + '/s';
const fmtMs = v => v >= 60000 ? (v / 60000).toFixed(1) + ' min' : v >= 1000 ? (v / 1000).toFixed(1) + ' s' : v >= 10 ? Math.round(v) + ' ms' : v.toFixed(1) + ' ms';
const fmtNum = v => v >= 1e9 ? (v / 1e9).toFixed(2) + 'B' : v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : v >= 1e3 ? (v / 1e3).toFixed(1) + 'k' : Math.round(v) + '';
const fmtMoney = v => v >= 1e6 ? '$' + (v / 1e6).toFixed(2) + 'M' : v >= 1e3 ? '$' + (v / 1e3).toFixed(2) + 'k' : '$' + v.toFixed(2);
const fmtBytes = v => v >= 1e12 ? (v / 1e12).toFixed(1) + ' TB' : v >= 1e9 ? (v / 1e9).toFixed(1) + ' GB' : (v / 1e6).toFixed(0) + ' MB';
const pct = v => Math.round(v * 100) + '%';
const MONTH = 2_592_000;
const tone = load => load >= 1 ? 'bad' : load >= .7 ? 'warn' : '';

const GROUPS = {
  edge:       { name: 'Edge & clients', cat: 'blue', icon: 'globe' },
  compute:    { name: 'Compute', cat: 'purple', icon: 'cpu' },
  data:       { name: 'Data stores', cat: 'green', icon: 'database' },
  messaging:  { name: 'Messaging', cat: 'amber', icon: 'audio-waveform' },
  processing: { name: 'Workflows & processing', cat: 'pink', icon: 'workflow' },
  ai:         { name: 'AI', cat: 'indigo', icon: 'brain' },
  external:   { name: 'External APIs', cat: 'slate', icon: 'plug' },
  observe:    { name: 'Observability', cat: 'teal', icon: 'chart-line' },
};

const ROWS = {
  in:        { i: 'arrow-right-to-line', l: 'Inbound', v: c => fmtRate(c.s.in) },
  out:       { i: 'arrow-right-from-line', l: 'Out', v: c => fmtRate(c.s.out) },
  load:      { i: 'gauge', l: 'Load', v: c => [`${pct(c.s.load)} of ${fmtRate(c.s.cap)}`, c.s.load >= 1 ? 'bad' : ''], bar: c => c.s.load },
  hit:       { i: 'circle-dot', l: 'Hit ratio', v: c => pct(c.s.hit), bar: c => c.s.hit, neutral: true },
  lat:       { i: 'timer', l: 'Latency', v: c => `${fmtMs(c.s.lat)} · p99 ${fmtMs(c.s.lat * 2.2 + 1)}` },
  lag:       { i: 'hourglass', l: 'Lag', v: c => c.s.backlog < 1 ? ['0', 'good'] : [`${fmtNum(c.s.backlog)} · ${fmtMs(c.s.backlog / Math.max(c.s.drain, .001) * 1000)}`, c.s.growing ? 'bad' : 'warn'] },
  drain:     { i: 'arrow-down-to-line', l: 'Drain', v: c => fmtRate(c.s.drain) },
  throttled: { i: 'ban', l: 'Throttled', v: c => c.s.drop > .5 ? [fmtRate(c.s.drop) + ' 429', 'bad'] : ['none', 'good'] },
  failed:    { i: 'circle-x', l: 'Failed', v: c => c.s.drop > .5 ? [fmtRate(c.s.drop), 'bad'] : ['none', 'good'] },
  cost:      { i: 'coins', l: 'Cost', v: c => fmtMoney(c.cost * MONTH) + '/mo' },
  fees:      { i: 'receipt', l: 'Fees', v: c => fmtMoney(c.s.served * (c.p.fee || 0) * MONTH) + '/mo' },
};

const opt = (l, i, opts, d, f = String) => ({ l, i, opts, d, f });
const rate = v => fmtRate(v);
const sized = (m, base) => base * m;

const TYPES = {
  users: {
    name: 'Users', group: 'edge', icon: 'users', desc: 'Real traffic from browsers and apps.',
    source: true, fixed: true,
    model: () => ({}),
    rows: [{ i: 'users', l: 'Users', v: c => fmtNum(c.s.in * 50) }, { i: 'smile', l: 'Apdex', v: c => [c.T.apdex.toFixed(2), c.T.apdex >= .94 ? 'good' : 'bad'] }, { i: 'activity', l: 'Requests', v: c => fmtRate(c.s.out) }],
  },
  cron: {
    name: 'Cron Scheduler', group: 'edge', icon: 'alarm-clock', desc: 'Fixed-rate jobs that run without users.',
    source: true, fixed: true, knobs: { rate: opt('Rate', 'repeat', [1, 10, 50, 200, 1000], 10, rate) },
    model: k => ({ rate: k.rate }),
    rows: ['k:rate', 'out'],
  },
  dns: {
    name: 'DNS', group: 'edge', icon: 'signpost', desc: 'Resolves names. TTL trades freshness for speed.',
    fixed: true, knobs: { ttl: opt('TTL', 'clock', ['30s', '5m', '1h'], '5m') },
    model: k => ({ cap: 1e6, lat: { '30s': 9, '5m': 3, '1h': 1 }[k.ttl], cost: .00002 }),
    rows: ['in', 'k:ttl', 'lat', 'out'],
  },
  cdn: {
    name: 'CDN', group: 'edge', icon: 'globe', desc: 'Edge cache. Longer TTL means more hits.',
    knobs: { ttl: opt('Cache TTL', 'clock', ['1m', '1h', '1d'], '1h') },
    model: (k, m) => ({ cap: 20000 * m, hit: { '1m': .4, '1h': .65, '1d': .85 }[k.ttl], lat: 4, cost: .00008 * m }),
    rows: ['in', 'hit', 'k:ttl', 'lat', 'out'],
  },
  waf: {
    name: 'WAF', group: 'edge', icon: 'shield', desc: 'Filters bad traffic. Paranoia costs CPU.',
    knobs: { level: opt('Paranoia', 'shield-check', [1, 2, 3, 4], 2, v => 'level ' + v) },
    model: (k, m) => ({ cap: 3000 * m / (1 + (k.level - 1) * .4), lat: .5 * k.level, cost: .00015 * m }),
    rows: ['in', 'load', 'k:level', 'out'],
  },
  apigw: {
    name: 'API Gateway', group: 'edge', icon: 'route', desc: 'Auth, routing, and a hard rate limit.',
    fixed: true, knobs: { limit: opt('Rate limit', 'gauge', [1000, 5000, 20000, Infinity], 5000, v => isFinite(v) ? rate(v) : 'off') },
    model: k => ({ cap: k.limit, lat: 6, perReq: .0000035, throttle: true }),
    rows: ['in', 'k:limit', 'throttled', 'lat', 'out'],
  },
  lb: {
    name: 'Load Balancer', group: 'edge', icon: 'split', desc: 'Spreads requests across replicas.',
    knobs: { policy: opt('Policy', 'shuffle', ['Round robin', 'Least conn', 'Weighted'], 'Round robin') },
    model: (k, m) => ({ cap: 4000 * m, lat: k.policy === 'Least conn' ? .8 : .5, cost: .0001 * m }),
    rows: ['in', 'load', 'k:policy', 'out'],
  },
  ratelimit: {
    name: 'Rate Limiter', group: 'edge', icon: 'filter', desc: 'Sheds excess load before it reaches services.',
    fixed: true, knobs: {
      algo: opt('Algorithm', 'shuffle', ['Token bucket', 'Sliding window', 'Fixed window'], 'Token bucket'),
      limit: opt('Limit', 'gauge', [500, 2000, 10000], 2000, rate),
    },
    model: k => ({ cap: k.limit * (k.algo === 'Token bucket' ? 1.1 : 1), lat: k.algo === 'Sliding window' ? 1.2 : .4, cost: .00005, throttle: true }),
    rows: ['in', 'k:algo', 'k:limit', 'throttled', 'out'],
  },
  ws: {
    name: 'WebSocket Gateway', group: 'edge', icon: 'radio-tower', desc: 'Holds live connections and pushes messages.',
    knobs: { fan: opt('Fan-out', 'megaphone', [1, 10, 100], 10, v => '×' + v) },
    model: (k, m) => ({ cap: 2000 * m, lat: 3, amp: k.fan, cost: .0002 * m }),
    rows: ['in', { i: 'plug-zap', l: 'Connections', v: c => fmtNum(c.s.in * 40) }, 'k:fan', 'load', 'out'],
  },

  app: {
    name: 'App Server', group: 'compute', icon: 'server', desc: 'Stateless service. Calls every dependency.',
    scale: 'replicas', fanout: true,
    knobs: {
      replicas: opt('Replicas', 'copy', [1, 2, 3, 4, 6, 8, 12, 16], 2, v => '×' + v),
      runtime: opt('Runtime', 'code', ['Go', 'Node', 'Java', 'Python'], 'Go', v => ({ Go: 'Go net/http', Node: 'Node fastify', Java: 'Java Netty', Python: 'Python uvicorn' })[v]),
    },
    model: (k, m) => {
      const rt = { Go: [250, 8], Node: [180, 12], Java: [220, 10], Python: [90, 25] }[k.runtime];
      return { cap: rt[0] * k.replicas * m, lat: rt[1], cost: .0002 * m * k.replicas };
    },
    rows: ['in', 'load', 'k:replicas', 'k:runtime', 'lat', 'out'],
  },
  micro: {
    name: 'Microservice', group: 'compute', icon: 'box', desc: 'Small gRPC service with its own replicas.',
    scale: 'replicas', fanout: true, knobs: { replicas: opt('Replicas', 'copy', [1, 2, 3, 4, 6, 8, 12], 2, v => '×' + v) },
    model: (k, m) => ({ cap: 400 * k.replicas * m, lat: 4, cost: .00012 * m * k.replicas }),
    rows: ['in', 'load', 'k:replicas', { i: 'code', l: 'Protocol', v: () => 'gRPC' }, 'lat', 'out'],
  },
  lambda: {
    name: 'Serverless Function', group: 'compute', icon: 'square-function', desc: 'Pay per call. Cold starts at low traffic.',
    fixed: true, scale: 'concurrency', fanout: true,
    knobs: {
      concurrency: opt('Concurrency', 'layers', [100, 500, 1000, 3000], 500),
      memory: opt('Memory', 'memory-stick', ['128 MB', '512 MB', '1 GB', '3 GB'], '512 MB'),
    },
    model: k => {
      const dur = { '128 MB': 120, '512 MB': 60, '1 GB': 40, '3 GB': 30 }[k.memory];
      const gb = { '128 MB': .125, '512 MB': .5, '1 GB': 1, '3 GB': 3 }[k.memory];
      return { cap: k.concurrency / (dur / 1000), lat: dur, perReq: .0000002 + gb * dur / 1000 * .0000166667 };
    },
    rows: ['in', 'load', 'k:concurrency', 'k:memory', { i: 'snowflake', l: 'Cold starts', v: c => c.s.load < .1 ? ['8%', 'warn'] : '1%' }, 'lat'],
  },
  workers: {
    name: 'Worker Pool', group: 'compute', icon: 'cog', desc: 'Background workers pulling jobs.',
    scale: 'workers', knobs: { workers: opt('Workers', 'users-round', [2, 4, 8, 16, 32, 64], 8) },
    model: (k, m) => ({ cap: 50 * k.workers * m, lat: 40, cost: .00005 * k.workers * m }),
    rows: ['in', 'load', 'k:workers', 'lat', 'out'],
  },
  auth: {
    name: 'Auth Service', group: 'compute', icon: 'key-round', desc: 'Verifies tokens or sessions.',
    scale: 'replicas', knobs: {
      token: opt('Tokens', 'ticket', ['JWT', 'Session'], 'JWT'),
      replicas: opt('Replicas', 'copy', [1, 2, 4, 8], 2, v => '×' + v),
    },
    model: (k, m) => ({ cap: (k.token === 'JWT' ? 2000 : 600) * k.replicas * m, lat: k.token === 'JWT' ? 1 : 4, cost: .0001 * k.replicas * m }),
    rows: ['in', 'load', 'k:token', 'k:replicas', 'lat', 'out'],
  },
  mesh: {
    name: 'Service Mesh', group: 'compute', icon: 'network', desc: 'Envoy sidecars. mTLS, retries, and telemetry.',
    fixed: true, knobs: { mtls: opt('mTLS', 'lock', ['on', 'off'], 'on') },
    model: k => ({ cap: 1e6, lat: k.mtls === 'on' ? 1.6 : .8, cost: .0001 }),
    rows: ['in', 'k:mtls', 'lat', 'out'],
  },
  graphql: {
    name: 'GraphQL Gateway', group: 'compute', icon: 'share-2', desc: 'One query fans out to many resolvers.',
    scale: 'replicas', knobs: {
      resolvers: opt('Resolvers', 'git-fork', [1, 3, 6, 12], 3, v => '×' + v),
      replicas: opt('Replicas', 'copy', [1, 2, 4, 8], 2, v => '×' + v),
    },
    model: (k, m) => ({ cap: 300 * k.replicas * m, lat: 6, amp: k.resolvers, cost: .00015 * k.replicas * m }),
    rows: ['in', 'load', 'k:resolvers', 'k:replicas', 'lat', 'out'],
  },

  postgres: {
    name: 'Postgres', group: 'data', icon: 'database', desc: 'Primary plus read replicas. Out is the change stream.',
    scale: 'replicas', decouple: true,
    knobs: {
      replicas: opt('Read replicas', 'copy', [0, 1, 2, 4], 0),
      reads: opt('Read mix', 'percent', [.5, .8, .95], .8, pct),
      pooler: opt('Pooler', 'plug', ['none', 'PgBouncer'], 'PgBouncer'),
    },
    model: (k, m) => {
      const w = 600 * m * (k.pooler === 'none' ? .7 : 1), r = 2500 * m * (1 + k.replicas) * (k.pooler === 'none' ? .7 : 1);
      return { cap: 1 / ((1 - k.reads) / w + k.reads / r), lat: 3, outRatio: 1 - k.reads, cost: .0005 * m * (1 + k.replicas) };
    },
    rows: ['in', 'load', 'k:replicas', 'k:reads', { i: 'git-compare-arrows', l: 'Replica lag', v: c => c.k.replicas ? fmtMs(4 + c.s.load ** 3 * 400) : '–' }, 'k:pooler', 'lat'],
  },
  dynamodb: {
    name: 'DynamoDB', group: 'data', icon: 'sheet', desc: 'Key-value at any scale. Mind the capacity mode.',
    fixed: true, knobs: {
      mode: opt('Mode', 'toggle-right', ['On-demand', 'Provisioned'], 'On-demand'),
      units: opt('Provisioned', 'gauge', [1000, 5000, 20000], 5000, v => fmtNum(v) + ' RCU'),
    },
    model: k => k.mode === 'On-demand'
      ? { cap: 40000, lat: 5, perReq: .00000125, throttle: true }
      : { cap: k.units, lat: 5, cost: k.units * .00013 / 3600 * 10, throttle: true },
    rows: ['in', 'k:mode', 'k:units', 'throttled', 'lat', 'cost'],
  },
  cassandra: {
    name: 'Cassandra', group: 'data', icon: 'orbit', desc: 'Wide-column, tunable consistency.',
    scale: 'nodes', knobs: {
      nodes: opt('Nodes', 'server', [3, 6, 12, 24], 3),
      cl: opt('Consistency', 'scale', ['ONE', 'QUORUM', 'ALL'], 'QUORUM'),
    },
    model: (k, m) => ({ cap: 1500 * k.nodes * m / { ONE: 1, QUORUM: 1.3, ALL: 1.8 }[k.cl], lat: { ONE: 2, QUORUM: 4, ALL: 9 }[k.cl], cost: .0003 * k.nodes * m }),
    rows: ['in', 'load', 'k:nodes', 'k:cl', 'lat'],
  },
  mongodb: {
    name: 'MongoDB', group: 'data', icon: 'leaf', desc: 'Document store, sharded by key.',
    scale: 'shards', knobs: { shards: opt('Shards', 'layout-grid', [1, 2, 4, 8], 1) },
    model: (k, m) => ({ cap: 1500 * k.shards * m, lat: 4, cost: .0004 * k.shards * m }),
    rows: ['in', 'load', 'k:shards', 'lat'],
  },
  redis: {
    name: 'Redis', group: 'data', icon: 'zap', desc: 'In-memory cache. Misses go downstream.',
    scale: 'shards', knobs: {
      hitTarget: opt('Working set fit', 'target', [.5, .7, .9, .99], .9, pct),
      eviction: opt('Eviction', 'trash-2', ['LRU', 'LFU'], 'LRU'),
      shards: opt('Cluster shards', 'layout-grid', [1, 3, 6], 1),
    },
    model: (k, m) => ({ cap: 40000 * k.shards * m, hit: Math.min(.995, k.hitTarget + (k.eviction === 'LFU' ? .03 : 0)), lat: .5, cost: .00015 * k.shards * m }),
    rows: ['in', 'hit', 'k:hitTarget', 'k:eviction', 'k:shards', 'lat', 'out'],
  },
  elastic: {
    name: 'Elasticsearch', group: 'data', icon: 'search', desc: 'Full-text search over shards.',
    scale: 'replicas', knobs: {
      shards: opt('Shards', 'layout-grid', [1, 3, 6, 12], 3),
      replicas: opt('Replicas', 'copy', [0, 1, 2], 1),
    },
    model: (k, m) => ({ cap: 300 * k.shards * (1 + k.replicas) * m, lat: 18 + 30 / k.shards, cost: .0002 * k.shards * (1 + k.replicas) * m }),
    rows: ['in', 'load', 'k:shards', 'k:replicas', { i: 'thermometer', l: 'Heap', v: c => pct(.35 + Math.min(c.s.load, 1) * .5) }, 'lat'],
  },
  s3: {
    name: 'Object Storage', group: 'data', icon: 'archive', desc: 'Blobs. Effectively unlimited, a bit slow.',
    fixed: true, sink: true, knobs: { tier: opt('Tier', 'snowflake', ['Standard', 'Infrequent', 'Glacier'], 'Standard') },
    model: k => ({ cap: 1e7, lat: { Standard: 30, Infrequent: 45, Glacier: 4 * 3600e3 }[k.tier], perReq: .000005 }),
    rows: ['in', 'k:tier', { i: 'hard-drive', l: 'Stored', v: c => fmtBytes(3.8e9 + c.t * c.s.in * 2e5) }, 'cost'],
  },
  warehouse: {
    name: 'Data Warehouse', group: 'data', icon: 'warehouse', desc: 'Columnar analytics. Seconds per scan.',
    fixed: true, sink: true, knobs: { size: opt('Warehouse', 'maximize-2', ['XS', 'S', 'M', 'L', 'XL'], 'S') },
    model: k => { const i = ['XS', 'S', 'M', 'L', 'XL'].indexOf(k.size); return { cap: 15 * 2 ** i, lat: 1700, cost: 2 ** i * 3 / 3600 }; },
    rows: [{ i: 'scan-line', l: 'Scans', v: c => fmtRate(c.s.in) }, 'load', 'k:size', 'lat', 'cost'],
  },
  clickhouse: {
    name: 'ClickHouse', group: 'data', icon: 'chart-column', desc: 'Real-time OLAP. Loves big inserts.',
    scale: 'nodes', sink: true, knobs: { nodes: opt('Nodes', 'server', [1, 3, 6, 12], 3) },
    model: (k, m) => ({ cap: 20000 * k.nodes * m, lat: 40, cost: .0004 * k.nodes * m }),
    rows: [{ i: 'arrow-right-to-line', l: 'Inserts', v: c => fmtRate(c.s.in) }, 'load', 'k:nodes', { i: 'rows-3', l: 'Rows', v: c => fmtNum(4.2e8 + c.t * c.s.in) }, 'lat'],
  },
  vectordb: {
    name: 'Vector DB', group: 'data', icon: 'chart-scatter', desc: 'Nearest-neighbour search on embeddings.',
    knobs: {
      index: opt('Index', 'network', ['HNSW', 'IVF-PQ'], 'HNSW'),
      dims: opt('Dimensions', 'ruler', [384, 768, 1536, 3072], 1536),
    },
    model: (k, m) => ({ cap: 600 * m * (k.index === 'HNSW' ? 1 : 2.2) * 768 / k.dims, lat: k.index === 'HNSW' ? 8 : 14, cost: .0003 * m }),
    rows: ['in', 'load', 'k:index', 'k:dims', { i: 'target', l: 'Recall@10', v: c => c.k.index === 'HNSW' ? '0.98' : '0.92' }, 'lat'],
  },

  kafka: {
    name: 'Kafka', group: 'messaging', icon: 'audio-waveform', desc: 'Durable log. Every consumer group gets every event.',
    async: true, fanout: true,
    knobs: {
      partitions: opt('Partitions', 'git-branch', [6, 12, 24, 48, 96], 12),
      consumers: opt('Consumers', 'users-round', [1, 3, 6, 12, 24, 48, 96], 3),
      rf: opt('Replication', 'copy', [1, 2, 3], 3, v => 'RF ' + v),
    },
    model: (k, m) => ({ cap: 8000 * m, lat: 2 + k.rf * 1.5, drain: Math.min(k.consumers, k.partitions) * 250, cost: .0003 * m * k.rf }),
    rows: ['in', 'k:partitions', 'k:consumers', 'k:rf', 'lag', 'out'],
    fix: (n, s, k) => {
      if (!s.growing) return null;
      if (k.consumers < k.partitions) return { knob: 'consumers' };
      return { knob: 'partitions', also: 'consumers' };
    },
  },
  rabbitmq: {
    name: 'RabbitMQ', group: 'messaging', icon: 'rabbit', desc: 'Work queue. Consumers compete for messages.',
    async: true, drainKnob: 'consumers',
    knobs: {
      consumers: opt('Consumers', 'users-round', [1, 4, 8, 16, 32, 64], 4),
      prefetch: opt('Prefetch', 'download', [1, 10, 50], 10),
    },
    model: (k, m) => ({ cap: 15000 * m, lat: 1.5, drain: k.consumers * { 1: 60, 10: 180, 50: 260 }[k.prefetch], cost: .0002 * m }),
    rows: ['in', 'k:consumers', 'k:prefetch', 'lag', 'out'],
  },
  sqs: {
    name: 'SQS Queue', group: 'messaging', icon: 'inbox', desc: 'Managed queue with a dead-letter queue.',
    async: true, fixed: true, drainKnob: 'consumers',
    knobs: {
      consumers: opt('Consumers', 'users-round', [1, 5, 10, 50, 100, 200], 10),
      visibility: opt('Visibility', 'eye-off', ['30s', '5m'], '30s'),
    },
    model: k => ({ cap: 1e6, lat: 12, drain: k.consumers * 100, perReq: .0000004, fail: k.visibility === '30s' ? .002 : .0005 }),
    rows: ['in', 'k:consumers', 'k:visibility', 'lag', { i: 'skull', l: 'Dead letters', v: c => [fmtRate(c.s.drop), c.s.drop > 1 ? 'warn' : ''] }, 'out'],
  },
  pubsub: {
    name: 'Pub/Sub Topic', group: 'messaging', icon: 'megaphone', desc: 'Fans each message out to every subscriber.',
    fixed: true, fanout: true, decouple: true,
    model: () => ({ cap: 1e6, lat: 15, perReq: .0000005 }),
    rows: ['in', { i: 'git-fork', l: 'Subscribers', v: c => String(c.kids) }, 'lat', 'out'],
  },
  cdc: {
    name: 'CDC (Debezium)', group: 'messaging', icon: 'git-compare', desc: 'Streams database changes as events.',
    decouple: true, knobs: { snapshot: opt('Snapshot', 'camera', ['initial', 'never'], 'never') },
    model: (k, m) => ({ cap: 6000 * m, lat: 150, cost: .0001 * m }),
    rows: [{ i: 'arrow-right-to-line', l: 'Changes', v: c => fmtRate(c.s.in) }, 'load', 'k:snapshot', 'lat', 'out'],
  },

  temporal: {
    name: 'Temporal', group: 'processing', icon: 'workflow', desc: 'Durable workflows. Activities run on workers.',
    async: true, drainKnob: 'workers',
    knobs: {
      activities: opt('Activities', 'list-checks', [1, 3, 5, 10], 3, v => v + ' / workflow'),
      workers: opt('Workers', 'users-round', [4, 8, 16, 32, 64, 128], 16),
      retry: opt('Retry policy', 'rotate-cw', ['none', '3× backoff'], '3× backoff'),
    },
    model: (k, m) => ({ cap: 3000 * m, lat: 9, amp: k.activities * (k.retry === 'none' ? 1 : 1.04), drain: k.workers * 40, cost: .0003 * m + k.workers * .00004 }),
    rows: [
      { i: 'play', l: 'Workflows', v: c => fmtRate(c.s.in) },
      { i: 'zap', l: 'Activities', v: c => fmtRate(c.s.work) },
      'k:activities', 'k:workers',
      { i: 'hourglass', l: 'Task backlog', v: c => c.s.backlog < 1 ? ['0', 'good'] : [`${fmtNum(c.s.backlog)} · ${fmtMs(c.s.backlog / c.s.drain * 1000)}`, c.s.growing ? 'bad' : 'warn'] },
      'k:retry', 'out',
    ],
  },
  flink: {
    name: 'Flink', group: 'processing', icon: 'waves', desc: 'Stateful stream processing with checkpoints.',
    scale: 'parallelism', decouple: true,
    knobs: {
      parallelism: opt('Parallelism', 'columns-3', [2, 4, 8, 16, 32], 4),
      checkpoint: opt('Checkpoint', 'save', ['10s', '60s'], '60s'),
    },
    model: (k, m) => ({ cap: 2500 * k.parallelism * m * (k.checkpoint === '10s' ? .85 : 1), lat: 60, cost: .0001 * k.parallelism * m }),
    rows: ['in', 'load', 'k:parallelism', 'k:checkpoint', { i: 'droplets', l: 'Watermark lag', v: c => fmtMs(800 + c.s.load ** 4 * 30000) }, 'out'],
  },
  spark: {
    name: 'Spark', group: 'processing', icon: 'sparkles', desc: 'Batch jobs over the lake.',
    scale: 'executors', decouple: true, knobs: { executors: opt('Executors', 'columns-3', [4, 16, 64, 256], 16) },
    model: (k, m) => ({ cap: 120 * k.executors * m, lat: 45000, cost: .00006 * k.executors * m }),
    rows: ['in', 'load', 'k:executors', 'lat', 'out'],
  },
  airflow: {
    name: 'Airflow', group: 'processing', icon: 'calendar-clock', desc: 'Scheduled DAGs of tasks.',
    scale: 'workers', decouple: true, knobs: { workers: opt('Workers', 'users-round', [2, 4, 8, 16], 4) },
    model: (k, m) => ({ cap: 20 * k.workers * m, lat: 2500, cost: .00008 * k.workers * m }),
    rows: [{ i: 'play', l: 'Task runs', v: c => fmtRate(c.s.in) }, 'load', 'k:workers', 'lat', 'out'],
  },

  llm: {
    name: 'LLM API', group: 'ai', icon: 'bot', desc: 'Hosted model. Slow, metered, rate limited.',
    fixed: true, throttle: true,
    knobs: {
      model: opt('Model', 'sparkles', ['Small', 'Large'], 'Small'),
      tokens: opt('Tokens / call', 'text', [500, 2000, 8000], 2000, fmtNum),
      tier: opt('Rate tier', 'gauge', [50, 500, 2000], 500, rate),
    },
    model: k => ({ cap: k.tier, lat: (k.model === 'Small' ? 300 : 900) + k.tokens * (k.model === 'Small' ? .15 : .5), perReq: k.tokens / 1000 * (k.model === 'Small' ? .0004 : .006), throttle: true }),
    rows: ['in', 'k:model', 'k:tokens', 'k:tier', 'throttled', 'lat', 'cost'],
  },
  gpu: {
    name: 'GPU Inference', group: 'ai', icon: 'microchip', desc: 'Self-hosted model on GPUs. Batching trades latency for throughput.',
    fixed: true, scale: 'gpus', sink: true,
    knobs: {
      gpus: opt('GPUs', 'copy', [1, 2, 4, 8, 16], 2),
      kind: opt('GPU', 'microchip', ['L4', 'A100', 'H100'], 'A100'),
      batch: opt('Batch', 'layers', [1, 8, 32], 8),
    },
    model: k => {
      const [rps, hr] = { L4: [12, .8], A100: [35, 3], H100: [70, 4.5] }[k.kind];
      const b = { 1: [1, 1], 8: [3, 1.6], 32: [5, 3] }[k.batch];
      return { cap: rps * k.gpus * b[0], lat: 220 * b[1], cost: hr * k.gpus / 3600 };
    },
    rows: [{ i: 'message-square', l: 'Prompts', v: c => fmtRate(c.s.in) }, 'load', 'k:gpus', 'k:kind', 'k:batch', 'lat', 'cost'],
  },
  embed: {
    name: 'Embedding Service', group: 'ai', icon: 'binary', desc: 'Turns text into vectors.',
    scale: 'replicas', knobs: { replicas: opt('Replicas', 'copy', [1, 2, 4, 8], 1, v => '×' + v) },
    model: (k, m) => ({ cap: 400 * k.replicas * m, lat: 18, cost: .0003 * k.replicas * m }),
    rows: ['in', 'load', 'k:replicas', 'lat', 'out'],
  },

  payments: {
    name: 'Payments API', group: 'external', icon: 'credit-card', desc: 'Card processor. Rate limited, slow, takes a fee.',
    fixed: true, sink: true,
    model: () => ({ cap: 100, lat: 420, fee: .3, throttle: true }),
    rows: [{ i: 'shopping-cart', l: 'Checkouts', v: c => fmtRate(c.s.in) }, 'throttled', 'lat', 'fees'],
  },
  email: {
    name: 'Email Provider', group: 'external', icon: 'mail', desc: 'Transactional email.',
    fixed: true, sink: true,
    model: () => ({ cap: 2000, lat: 300, perReq: .0001, throttle: true }),
    rows: [{ i: 'send', l: 'Sends', v: c => fmtRate(c.s.in) }, 'throttled', 'lat', 'cost'],
  },
  sms: {
    name: 'SMS Provider', group: 'external', icon: 'message-square', desc: 'Text messages. Expensive per send.',
    fixed: true, sink: true,
    model: () => ({ cap: 100, lat: 600, perReq: .0079, throttle: true }),
    rows: [{ i: 'send', l: 'Sends', v: c => fmtRate(c.s.in) }, 'throttled', 'lat', 'cost'],
  },
  thirdparty: {
    name: 'Third-party API', group: 'external', icon: 'plug', desc: 'Someone else’s service. It fails sometimes.',
    fixed: true, sink: true, knobs: { retries: opt('Retries', 'rotate-cw', [0, 1, 3], 1) },
    model: k => ({ cap: 500, lat: 250 * (1 + k.retries * .05), fail: .02 * .3 ** k.retries, throttle: true }),
    rows: ['in', 'k:retries', 'failed', 'lat'],
  },
  idp: {
    name: 'Identity Provider', group: 'external', icon: 'fingerprint', desc: 'Hosted login and OAuth.',
    fixed: true, sink: true,
    model: () => ({ cap: 300, lat: 140, perReq: .00002, throttle: true }),
    rows: [{ i: 'log-in', l: 'Logins', v: c => fmtRate(c.s.in) }, 'throttled', 'lat'],
  },

  metrics: {
    name: 'Metrics (Prometheus)', group: 'observe', icon: 'chart-line', desc: 'Time series scraped from services.',
    fixed: true, sink: true, decouple: true, knobs: { retention: opt('Retention', 'calendar', ['15d', '90d', '1y'], '15d') },
    model: k => ({ cap: 1e7, lat: 0, cost: { '15d': .0002, '90d': .0006, '1y': .0018 }[k.retention] }),
    rows: [{ i: 'activity', l: 'Samples', v: c => fmtRate(c.s.in * 20) }, { i: 'list', l: 'Active series', v: c => fmtNum(2e5 + c.s.in * 300) }, 'k:retention', 'cost'],
  },
  logs: {
    name: 'Log Pipeline', group: 'observe', icon: 'scroll-text', desc: 'Ships, indexes, and stores logs.',
    fixed: true, sink: true, decouple: true, knobs: { sample: opt('Sampling', 'percent', [1, .1, .01], 1, pct) },
    model: k => ({ cap: 1e7, lat: 0, perReq: 1e-6 * k.sample }),
    rows: [{ i: 'scroll-text', l: 'Lines', v: c => fmtRate(c.s.in * 6 * c.k.sample) }, { i: 'hard-drive', l: 'Ingest', v: c => fmtBytes(c.s.in * 6 * c.k.sample * 400 * 86400) + '/day' }, 'k:sample', 'cost'],
  },
  tracing: {
    name: 'Tracing (OTel)', group: 'observe', icon: 'list-tree', desc: 'Distributed traces through an OTel collector.',
    fixed: true, sink: true, decouple: true, knobs: { sample: opt('Sampling', 'percent', [1, .1, .01], .1, pct) },
    model: k => ({ cap: 1e7, lat: 0, perReq: 5e-6 * k.sample }),
    rows: [{ i: 'list-tree', l: 'Spans', v: c => fmtRate(c.s.in * 8 * c.k.sample) }, 'k:sample', 'cost'],
  },
};

const SAMPLE = {
  nodes: [
    ['u', 'users', 0, 0, 340],
    ['cdn', 'cdn', 2, 330, 120],
    ['gw', 'apigw', 0, 330, 450],
    ['lb', 'lb', 1, 660, 450],
    ['a1', 'app', 1, 990, 100],
    ['a2', 'app', 1, 990, 470],
    ['r', 'redis', 1, 1320, 40],
    ['pg', 'postgres', 1, 1650, 40],
    ['k', 'kafka', 1, 1320, 450],
    ['t', 'temporal', 1, 1650, 430],
    ['w', 'workers', 1, 1980, 430],
    ['f', 'flink', 0, 1650, 790],
    ['ch', 'clickhouse', 0, 1980, 790],
  ].map(([id, type, size, x, y]) => ({ id, type, size, x, y })),
  edges: [['u', 'cdn'], ['cdn', 'gw'], ['gw', 'lb'], ['lb', 'a1'], ['lb', 'a2'], ['a1', 'r'], ['a2', 'r'], ['r', 'pg'],
    ['a1', 'k'], ['a2', 'k'], ['k', 't'], ['k', 'f'], ['t', 'w'], ['f', 'ch']].map(([from, to]) => ({ from, to })),
};
