# 1. Estágio de "Build" - onde instalamos e compilamos o código
FROM node:18-alpine AS development

WORKDIR /app

# Copia os arquivos de definição de pacotes
COPY package*.json ./

# Instala TODAS as dependências (incluindo as de desenvolvimento)
RUN npm install

# Copia o resto do código-fonte
COPY . .

# Comando padrão para rodar em modo "desenvolvimento"
CMD ["npm", "run", "start:dev"]