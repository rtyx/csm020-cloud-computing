output "network" {
    value = module.vpc.vpc_network_name
}

output "instance" {
    value = module.compute-engine.instance_name
}

output "instance_ip" {
    value = module.compute-engine.instance.network_interface[0].access_config[0].nat_ip
}

output "ssh_user" {
    value = "ubuntu"  # Default user for Ubuntu images
}

output "zone" {
    value = var.zone
}
