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

# Create inventory file with actual values
sed -e "s/\${INSTANCE_IP}/$INSTANCE_IP/g" \
    -e "s/\${SSH_USER}/$SSH_USER/g" \
    ansible/inventory/hosts.yml > ansible/inventory/hosts.yml.tmp

# Run Ansible playbook and capture its exit code
ansible-playbook \
  -i ansible/inventory/hosts.yml.tmp \
  ansible/playbooks/configure-instance.yml || {
    echo "Ansible playbook failed"
    rm ansible/inventory/hosts.yml.tmp
    exit 1
  }

# Clean up
rm ansible/inventory/hosts.yml.tmp 