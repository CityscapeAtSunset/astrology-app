FROM mcr.microsoft.com/devcontainers/javascript-node:20

# Install Python
RUN apt-get update && export DEBIAN_FRONTEND=noninteractive \
    && apt-get -y install --no-install-recommends \
        python3 \
        python3-pip \
        python3-venv \
    && apt-get clean -y && rm -rf /var/lib/apt/lists/*

# Install Python packages
RUN pip3 install --no-cache-dir \
    fastapi==0.104.1 \
    uvicorn[standard]==0.24.0 \
    flatlib==0.4.0 \
    sqlalchemy==2.0.23 \
    pydantic==2.5.0 \
    python-dotenv==1.0.0 \
    alembic==1.12.1 \
    python-dateutil==2.8.2 \
    requests==2.31.0

# Set the default shell to bash
SHELL ["/bin/bash", "-c"]