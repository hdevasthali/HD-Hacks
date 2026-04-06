# Adoption & Tech Radar

This table tracks active adoption of this template and highlights
experiments or deviations from the default stack. We also maintain a working [spreadsheet here](https://docs.google.com/spreadsheets/d/1q9mZi2KEGeLDNW9IBKHtAPMoeKKpyAud1YEQ1AavBG0/edit?gid=0#gid=0).

| Project                                                                     | Team                 | Production | Persistence | Messaging | Started w/bedrock | Experiments / Notes                                                                                                                             |
| --------------------------------------------------------------------------- | -------------------- | ---------- | ----------- | --------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| [beacon](https://github.com/OpenGov/beacon)                                 | Platform             | –          | Postgres    | –         | ✅                | Initial adoption                                                                                                                                |
| [eam-geospatial-service](https://github.com/OpenGov/eam-geospatial-service) | EAM                  | –          | PostGIS     | –         | ✅                | Geospatial focus                                                                                                                                |
| [erp-fin-ap](https://github.com/OpenGov/erp-fin-ap)                         | FIN                  | –          | Postgres    | –         | ✅                | –                                                                                                                                               |
| [gab-import-service](https://github.com/OpenGov/gab-import-service)         | GAB                  | –          | Postgres    | –         | ✅                | –                                                                                                                                               |
| [ipfx-core](https://github.com/OpenGov/ipfx-core)                           | Integration Platform | –          | Postgres    | –         | ❌                | Existing Conductor/maestro + Bun/Effect/Drizzle app that adopts parts of the bedrock library (EnvLogger, mapNotFound, and base error handling). |
| [pro-purchase-order-api](https://github.com/OpenGov/pro-purchase-order-api) | PRO                  | –          | Postgres    | –         | ❌                | Architecture decisions doc; started from spec/boilerplate, then adopted @opengov/bedrock.                                                       |

---

## Tech radar

### Message Queues & Event Streaming

#### Kafka client library

We have used `kafkajs` in the past ([utility-billing](https://github.com/OpenGov/utility-billing/blob/main/apps/workers/package.json)), but this library is [no longer maintained](https://github.com/nestjs/nest/issues/13223). We suggest evaluating using `@confluentinc/kafka-javascript` for future projects, but defer to project maintainers to evaluate sharp edges before making a strong recommendation.

| Library                            | Maturity                                                 | Recently-updated signal                      | Adoption signal                                                          | "KafkaJS-like DX"?                                                                                                    |
| ---------------------------------- | -------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| **@confluentinc/kafka-javascript** | Medium (newer client, mature core) ([Confluent][k1])     | Active docs + releases ([GitHub][k2])        | Lower stars than KafkaJS, positioned as official ([GitHub][k3])          | **Yes** (migration guides + KafkaJS API) ([Confluent Documentation][k4])                                              |
| **node-rdkafka**                   | **High** ([npm][k5])                                     | Releases through Dec 2025 ([GitHub][k6])     | ~tens of thousands/week downloads ([npmtrends.com][k7])                  | Partially (different ergonomics)                                                                                      |
| **kafka-node**                     | High (historical)                                        | **Stale** (6 years) ([npm][k8])              | Moderate downloads, legacy ([npmtrends.com][k7])                         | Somewhat, but dated                                                                                                   |
| **@platformatic/kafka**            | Medium (modern, pure TS/JS, no native addon) ([npm][k9]) | Active; published 8 days ago ([GitHub][k10]) | 20 dependents, ~347 stars; positioned as KafkaJS successor ([blog][k11]) | **Yes** (promise/callback APIs, built-in serializers, streams + async iterators; improved over KafkaJS) ([blog][k11]) |

---

<!-- Kafka client library references (Tech radar) -->

[k1]: https://www.confluent.io 'Confluent'
[k2]: https://github.com/confluentinc/kafka-javascript 'kafka-javascript - GitHub'
[k3]: https://github.com/confluentinc/kafka-javascript 'kafka-javascript - GitHub'
[k4]: https://docs.confluent.io/platform/current/clients/confluent-kafka-javascript/ 'Confluent Kafka JavaScript - Documentation'
[k5]: https://www.npmjs.com/package/node-rdkafka 'node-rdkafka - npm'
[k6]: https://github.com/Blizzard/node-rdkafka 'node-rdkafka - GitHub'
[k7]: https://npmtrends.com/node-rdkafka-vs-kafka-node 'npm trends - Kafka clients'
[k8]: https://www.npmjs.com/package/kafka-node 'kafka-node - npm'
[k9]: https://www.npmjs.com/package/@platformatic/kafka '@platformatic/kafka - npm'
[k10]: https://github.com/platformatic/kafka 'platformatic/kafka - GitHub'
[k11]: https://blog.platformatic.dev/why-we-created-another-kafka-client-for-nodejs 'Why we created another Kafka client for Node.js - Platformatic Blog'
