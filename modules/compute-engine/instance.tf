resource "google_compute_disk" "mongodb_data" {
  name = "${var.name}-mongodb-data"
  type = "pd-ssd"
  size = 10
  zone = var.zone
}

resource "google_project_oauth_client" "web_client" {
  project = "csm020-project"
  name = "csm020-client"
  display_name = "OAuth Client for App"
  redirect_uris = [
    "http://localhost:3000/api/auth/google/callback",
    "https://csm020.com/api/auth/google/callback"
  ]
  supported_oauth_scopes = [
    "https://www.googleapis.com/auth/userinfo.email",
    "https://www.googleapis.com/auth/userinfo.profile"
  ]
}

resource "google_compute_instance" "instance" {
  name         = var.name
  machine_type = var.machine_type

  boot_disk {
    initialize_params {
      image = var.image
    }
  }

  attached_disk {
    source = google_compute_disk.mongodb_data.self_link
    device_name = "mongodb-data"
  }

  network_interface {
    network = var.network
    access_config {}
  }

  metadata_startup_script = <<-EOF
    #!/bin/bash
    apt-get update
    apt-get install -y \
      apt-transport-https \
      ca-certificates \
      curl \
      gnupg \
      lsb-release

    # Add Docker GPG key and repo
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
    echo \
      "deb [arch=amd64 signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu \
      $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null

    # Install Docker
    apt-get update
    apt-get install -y docker-ce docker-ce-cli containerd.io
    systemctl start docker
    systemctl enable docker

    # Format and mount MongoDB disk if not already formatted
    DISK_DEVICE="/dev/disk/by-id/google-mongodb-data"
    DATA_DIR="/mnt/mongodb"
    
    mkdir -p $DATA_DIR
    
    if ! blkid $DISK_DEVICE; then
      mkfs.ext4 $DISK_DEVICE
    fi
    
    echo "$DISK_DEVICE $DATA_DIR ext4 defaults 0 2" >> /etc/fstab
    mount -a
    
    chown -R 1001:1001 $DATA_DIR
    chmod 755 $DATA_DIR
  EOF

  tags                    = ["node-app", "http-server", "https-server"]
}
