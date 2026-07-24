#!/bin/bash
cd /home/z/my-project
while true; do
  echo "=== Server starting at $(date) ===" >> /home/z/my-project/dev.log
  bun run dev >> /home/z/my-project/dev.log 2>&1
  EXIT_CODE=$?
  echo "=== Server exited with code $EXIT_CODE at $(date) ===" >> /home/z/my-project/dev.log
  sleep 2
done
