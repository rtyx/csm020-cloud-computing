#!/bin/bash

# Exit on error
set -e

# Get instance IP
echo "Getting instance IP..."
INSTANCE_IP=$(gcloud compute instances describe csm020-447616-instance \
    --zone=europe-west4-a \
    --format='get(networkInterfaces[0].accessConfigs[0].natIP)')

if [ -z "$INSTANCE_IP" ]; then
    echo "Error: Could not get instance IP"
    exit 1
fi

echo "Instance IP: $INSTANCE_IP"

# Check if SSH user is set
if [ -z "$GCP_SSH_USER" ]; then
    echo "Error: GCP_SSH_USER environment variable is not set"
    exit 1
fi

echo "Using SSH user: $GCP_SSH_USER"

# Create SSH directory if it doesn't exist
mkdir -p /home/runner/.ssh
chmod 700 /home/runner/.ssh

# Generate SSH key if it doesn't exist
if [ ! -f /home/runner/.ssh/google_compute_engine ]; then
    echo "Generating SSH key..."
    ssh-keygen -t rsa -f /home/runner/.ssh/google_compute_engine -N ""
    chmod 600 /home/runner/.ssh/google_compute_engine
fi

# Add SSH key to instance metadata
echo "Adding SSH key to instance metadata..."
gcloud compute instances add-metadata csm020-447616-instance \
    --zone=europe-west4-a \
    --metadata-from-file ssh-keys=/home/runner/.ssh/google_compute_engine.pub

# Create inventory file
echo "Creating inventory file..."
cat > inventory.yml << EOF
all:
  hosts:
    gcp_instance:
      ansible_host: $INSTANCE_IP
      ansible_user: $GCP_SSH_USER
      ansible_ssh_private_key_file: /home/runner/.ssh/google_compute_engine
EOF

# Run Ansible playbook
echo "Running Ansible playbook..."
ansible-playbook -i inventory.yml --inventory-format yaml ansible/playbook.yml

# Cleanup
echo "Cleaning up..."
rm -f inventory.yml
