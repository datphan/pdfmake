#!/bin/bash

npm install
npm install -g nodemon
nodemon --exec "npm run build" --watch src/