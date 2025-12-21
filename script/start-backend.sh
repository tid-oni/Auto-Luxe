#!/bin/bash

export MYSQL_CONNECTION_STRING="Server=127.0.0.1;Port=3306;Database=lusion_cars;User=root;Password=;AllowPublicKeyRetrieval=true;SslMode=None"

sleep 5

MYSQL_BIN="/nix/store/0m5amw6lqhzla9b476f0galar7dcd33j-mysql-8.0.36/bin"
$MYSQL_BIN/mysql -u root -h 127.0.0.1 -P 3306 -e "CREATE DATABASE IF NOT EXISTS lusion_cars;" 2>/dev/null || echo "Database creation will be handled by EF Core"

cd Backend/LusionCars
echo "Starting ASP.NET Core MVC backend on port 5000..."
dotnet run --urls "http://0.0.0.0:5000"
