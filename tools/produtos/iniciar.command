#!/bin/bash
# Atalho para macOS/Linux: entra na pasta do projeto e abre o painel.
cd "$(dirname "$0")/../.." || exit 1
python3 tools/produtos/app.py
