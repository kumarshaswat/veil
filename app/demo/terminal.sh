#!/bin/bash
# Prints a fake terminal session for the Veil demo. All data is fake.
G=$'\e[32m'; B=$'\e[1;34m'; Y=$'\e[33m'; D=$'\e[2m'; R=$'\e[0m'
p() { printf "${G}shaz@macbook${R} ${B}~/inventory-service${R} %% %s\n" "$1"; }
clear
p "git log --oneline -3"
echo "${Y}228f219${R} fix typo in readme"
echo "${Y}e9cb0eb${R} bump version to 2.14.3"
echo "${Y}4c1d7aa${R} add retry logic to order sync"
p "npm install"
echo "added 214 packages, and audited 215 packages in 9s"
echo "found ${G}0${R} vulnerabilities"
p "curl -s https://api.example.com/v1/orders -H \"Authorization: Bearer kNhFdnXsiVpzz63FfkCzJr4i0B3JrTAw\""
echo '{"orders": 3, "status": "ok"}'
p "ssh deploy@203.0.113.42"
echo "deploy@203.0.113.42's password:"
echo "Welcome to Ubuntu 24.04 LTS"
