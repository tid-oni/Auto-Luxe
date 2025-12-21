#!/bin/bash

cd Backend/LusionCars
echo "Starting ASP.NET Core MVC backend with SQLite on port 5000..."
dotnet run --urls "http://0.0.0.0:5000"
