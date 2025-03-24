#!/bin/bash

# Get instance IP
INSTANCE_IP=$(gcloud compute instances describe csm020-447616-instance \
  --zone=europe-west4-a \
  --format='get(networkInterfaces[0].accessConfigs[0].natIP)')

# Get SSH user
SSH_USER=$(gcloud compute os-login describe-profile --format='value(posixAccounts[0].username)')

# Create inventory file with actual values
sed -e "s/\${INSTANCE_IP}/$INSTANCE_IP/g" \
    -e "s/\${SSH_USER}/$SSH_USER/g" \
    ansible/inventory/hosts.yml > ansible/inventory/hosts.yml.tmp

# Run Ansible playbook
ansible-playbook \
  -i ansible/inventory/hosts.yml.tmp \
  ansible/playbooks/configure-instance.yml

# Clean up
rm ansible/inventory/hosts.yml.tmp 