#!/bin/bash

# Set environment variables from GitHub Actions workflow
export TF_VAR_project_id='csm020-447616'
export TF_VAR_name='csm020-447616'
export TF_VAR_region='europe-west4'
export TF_VAR_zone='europe-west4-a'
export tf_bucket_name='csm020-447616-bucket'

# MongoDB disk configuration
export TF_VAR_mongodb_disk_size='10'  # Size in GB
export TF_VAR_mongodb_disk_type='pd-ssd'  # Using SSD for better performance

# Instructions for the user
echo "Environment variables set!"
echo "To authenticate with Google Cloud, run:"
echo "gcloud auth application-default login"
echo ""
echo "Then you can run Terraform commands:"
echo "terraform init -backend-config=\"bucket=${tf_bucket_name}\""
echo "terraform plan"
echo "terraform apply"
echo ""
echo "Note: This will create a ${TF_VAR_mongodb_disk_size}GB ${TF_VAR_mongodb_disk_type} disk for MongoDB data." 