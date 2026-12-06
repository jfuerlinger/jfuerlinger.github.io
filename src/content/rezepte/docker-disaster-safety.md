---
title: "Use of scripted docker-compose.yml files disaster safety"
description: "Keep all containers in docker-compose files in a repository to restore them after a disaster."
order: 3
---

The basic idea is to configure all Docker containers cleanly via docker-compose.yml files so that they can be started, stopped and updated via scripts. These scripts and the corresponding docker-compose.yml files are managed in an infrastructure Github repository.
