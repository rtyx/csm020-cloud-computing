#!/bin/bash

# Exit on any error
set -e

# Get instance IP
INSTANCE_IP=$(gcloud compute instances describe csm020-447616-instance \
  --zone=europe-west4-a \
  --format='get(networkInterfaces[0].accessConfigs[0].natIP)')

# Use SSH user from repository secret
SSH_USER="$GCP_SSH_USER"

if [ -z "$SSH_USER" ]; then
    echo "Error: GCP_SSH_USER secret is not set"
    exit 1
fi

echo "Using SSH user: $SSH_USER"

# Create SSH directory if it doesn't exist
mkdir -p ~/.ssh
chmod 700 ~/.ssh

# Generate SSH key if it doesn't exist
if [ ! -f ~/.ssh/google_compute_engine ]; then
    ssh-keygen -t rsa -f ~/.ssh/google_compute_engine -N ""
    chmod 600 ~/.ssh/google_compute_engine
fi

# Add the public key to the instance
gcloud compute instances add-metadata csm020-447616-instance \
    --zone=europe-west4-a \
    --metadata-from-file ssh-keys=~/.ssh/google_compute_engine.pub

# Create inventory file with actual values, outputting to a proper YAML file
sed -e "s/\${INSTANCE_IP}/$INSTANCE_IP/g" \
    -e "s/\${SSH_USER}/$SSH_USER/g" \
    ansible/inventory/hosts.yml > ansible/inventory/hosts.generated.yml

# Run Ansible playbook using the generated inventory file and capture its exit code
ansible-playbook \
  -i ansible/inventory/hosts.generated.yml \
  --private-key ~/.ssh/google_compute_engine \
  ansible/playbooks/configure-instance.yml || {
    echo "Ansible playbook failed"
    rm ansible/inventory/hosts.generated.yml
    exit 1
  }

# Clean up
rm ansible/inventory/hosts.generated.yml
