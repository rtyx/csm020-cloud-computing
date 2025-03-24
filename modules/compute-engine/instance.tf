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

  tags                    = ["node-app", "http-server", "https-server"]
  metadata_startup_script = file("${path.module}/scripts/install-docker.sh")
}
