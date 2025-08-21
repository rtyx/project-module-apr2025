#!/bin/bash

# MongoDB Docker management script for Gazing Head project

case "$1" in
  "start")
    echo "Starting MongoDB containers..."
    docker compose up -d
    echo "MongoDB is running on localhost:27017"
    echo "Mongo Express (web interface) is available at http://localhost:8081"
    echo "Username: admin, Password: password123"
    ;;
  "stop")
    echo "Stopping MongoDB containers..."
    docker compose down
    ;;
  "restart")
    echo "Restarting MongoDB containers..."
    docker compose restart
    ;;
  "logs")
    echo "Showing MongoDB logs..."
    docker compose logs -f mongodb
    ;;
  "status")
    echo "Checking MongoDB container status..."
    docker compose ps
    ;;
  "reset")
    echo "Resetting MongoDB containers and data..."
    docker compose down -v
    docker compose up -d
    echo "MongoDB has been reset and restarted"
    ;;
  "shell")
    echo "Opening MongoDB shell..."
    docker exec -it gazing-head-mongodb mongosh -u admin -p password123 --authenticationDatabase admin gazing_head
    ;;
  *)
    echo "Usage: $0 {start|stop|restart|logs|status|reset|shell}"
    echo ""
    echo "Commands:"
    echo "  start   - Start MongoDB containers"
    echo "  stop    - Stop MongoDB containers"
    echo "  restart - Restart MongoDB containers"
    echo "  logs    - Show MongoDB logs"
    echo "  status  - Show container status"
    echo "  reset   - Reset containers and data"
    echo "  shell   - Open MongoDB shell"
    exit 1
    ;;
esac
