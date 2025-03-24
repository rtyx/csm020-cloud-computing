variable "name" {
  type    = string
}

variable "network" {
  type    = string
}

variable "machine_type" {
  type    = string
  default = "e2-small"
}

variable "image" {
  type    = string
  default = "ubuntu-1804-bionic-v20211115"
}

variable "ssh_user" {
  type    = string
  default = "ubuntu"
}

variable "zone" {
  type        = string
  description = "The zone to host the instance in."
}
