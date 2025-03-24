#!/bin/bash

# Install Docker
echo ">>> Installing Docker..."
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Configure Docker permissions for OS Login users
echo ">>> Configuring Docker permissions..."

# Create docker group if it doesn't exist
sudo groupadd -f docker

# Add OS Login users to docker group
for user in $(ls /home); do
    if [[ $user == sa_* ]]; then
        echo "Adding $user to docker group..."
        sudo usermod -aG docker $user
    fi
done

# Ensure Docker is running
sudo systemctl enable docker
sudo systemctl start docker

echo ">>> Docker installation and configuration completed"
