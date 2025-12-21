#!/bin/bash

MYSQL_BIN="/nix/store/0m5amw6lqhzla9b476f0galar7dcd33j-mysql-8.0.36/bin"
DATA_DIR="$HOME/mysql_data"
SOCKET_DIR="/tmp/mysql"
SOCKET="$SOCKET_DIR/mysql.sock"

mkdir -p $SOCKET_DIR

if [ ! -d "$DATA_DIR/mysql" ]; then
    echo "Initializing MySQL data directory..."
    $MYSQL_BIN/mysqld --initialize-insecure --datadir=$DATA_DIR --user=$(whoami)
    sleep 3
fi

echo "Starting MySQL server on port 3306..."
exec $MYSQL_BIN/mysqld \
    --datadir=$DATA_DIR \
    --socket=$SOCKET \
    --port=3306 \
    --bind-address=127.0.0.1
