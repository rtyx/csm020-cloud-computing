#!/bin/bash

# Exit on error
set -e

# Get instance IP and SSH user from Terraform output
echo "Getting instance details from Terraform..."
INSTANCE_IP=$(terraform output -raw instance_ip)
SSH_USER=$(terraform output -raw ssh_user)

if [ -z "$INSTANCE_IP" ]; then
    echo "Error: Could not get instance IP from Terraform output"
    exit 1
fi

if [ -z "$SSH_USER" ]; then
    echo "Error: Could not get SSH user from Terraform output"
    exit 1
fi

echo "Instance IP: $INSTANCE_IP"
echo "Using SSH user: $SSH_USER"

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
gcloud compute instances add-metadata $(terraform output -raw instance) \
    --zone=$(terraform output -raw zone) \
    --metadata-from-file ssh-keys=/home/runner/.ssh/google_compute_engine.pub

# Create inventory file
echo "Creating inventory file..."
cat > inventory.yml << EOF
all:
  hosts:
    gcp_instance:
      ansible_host: $INSTANCE_IP
      ansible_user: $SSH_USER
      ansible_ssh_private_key_file: /home/runner/.ssh/google_compute_engine
EOF

# Run Ansible playbook
echo "Running Ansible playbook..."
ansible-playbook -i inventory.yml ansible/playbooks/configure-instance.yml

# Cleanup
echo "Cleaning up..."
rm -f inventory.yml
