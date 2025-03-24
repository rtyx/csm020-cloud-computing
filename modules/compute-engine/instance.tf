resource "google_compute_disk" "mongodb_data" {
  name = "${var.name}-mongodb-data"
  type = "pd-ssd"
  size = 10
  zone = var.zone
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

  provisioner "remote-exec" {
    connection {
      type        = "ssh"
      user        = "ubuntu"
      private_key = file("~/.ssh/id_rsa")
      host        = self.network_interface[0].access_config[0].nat_ip
    }

    # Wait for SSH to become available
    inline = ["echo 'SSH is ready!'"]
  }

  tags                    = ["node-app", "http-server", "https-server"]
}
