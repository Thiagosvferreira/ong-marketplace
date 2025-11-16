# 1. Usa a imagem Node 20
FROM node:20-alpine

# 2. Define o diretório de trabalho
WORKDIR /app

# 3. Copia os arquivos de pacote
COPY package.json package-lock.json ./

# 4. Instala as dependências
# (Isto cria a pasta /app/node_modules DENTRO do container)
RUN npm install

# 5. Expõe a porta 3000 (onde o 'npm run dev' roda)
EXPOSE 3000

# 6. O comando padrão para rodar em modo de DESENVOLVIMENTO
CMD ["npm", "run", "dev"]