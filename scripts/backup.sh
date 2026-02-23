#!/usr/bin/env bash
# 备份用户数据与 .env（在 app框架 目录下执行： bash scripts/backup.sh）
set -e
DIR="$(cd "$(dirname "$0")/.." && pwd)"
BACKUP_DIR="${DIR}/backups"
mkdir -p "$BACKUP_DIR"
TS=$(date +%Y%m%d_%H%M%S)
if [ -f "${DIR}/server/data/users.json" ]; then
  cp "${DIR}/server/data/users.json" "${BACKUP_DIR}/users_${TS}.json"
  echo "已备份: backups/users_${TS}.json"
fi
if [ -f "${DIR}/server/.env" ]; then
  cp "${DIR}/server/.env" "${BACKUP_DIR}/env_${TS}.bak"
  echo "已备份: backups/env_${TS}.bak"
fi
echo "备份完成。"
