# Jairco

The Jairco discord bot

# Setup

* In `.env.example` fill in the config values
* Remove `.example` from `.env.example`
* Now move onto `starting`!

# Starting

* Make sure you have docker and docker compose installed
* Open a terminal and navigate to the bots folder
* Run `docker compose up -d` and the bot should startup
* The bot is now ready for use

# Metrics

The bot serves [Prometheus](https://prometheus.io) metrics at `/metrics` on port `9000`. Change the port with `HTTP_PORT`.

The port isn't published by the compose files. There is no login on it, so don't make it public. To use it:

* Let Prometheus join the `backend` network and scrape `bot:9000`, or publish the port to your own machine with `127.0.0.1:9000:9000`
* Add the bot to the `scrape_configs` of Prometheus:
  ```yaml
  - job_name: jairco
    scrape_interval: 5s
    static_configs:
      - targets: ["bot:9000"]
  ```
* In Grafana, go to `Dashboards` > `New` > `Import` and upload `grafana-dashboard.json`

The dashboard refreshes every 5 seconds. Numbers are as recent as the last scrape, and graphs over the last hour are up to about 10 seconds behind that. Graphs over a longer time range are further behind, because they have fewer points per minute.

# Npm commands
* `npm run lint` Lint the entire project
* `npm run fix` Fix the project according to the linter
* `npm run build` Build both the bot and scripts
* `npm run start` Start the compiled bot
* `npm run dev` Start the bot and watch for changes
* `npm run new:task` Create a new task file
* `npm run new:event` Create a new event handler file
* `npm run new:interaction` Create a new interaction file

