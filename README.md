# Gerador de Playlists Personalizadas

- [x] **Registrar a aplicação no Spotify Developer Dashboard**
  - [x] Criar uma conta no [Spotify Developer Dashboard](https://developer.spotify.com/dashboard/)
  - [x] Criar uma nova aplicação
  - [x] Obter as credenciais de cliente (Client ID e Client Secret)
  - [x] Definir os redirecionamentos permitidos (Redirect URIs)

- [x] **Implementar o fluxo de autenticação OAuth 2.0**
  - [x] Implementar o fluxo de autorização para obter um token de acesso
  - [ ] Armazenar o token de acesso de forma segura para uso em chamadas subsequentes à API

- [ ] **Obter o histórico de músicas do usuário**
  - [x] Usar o token de acesso para fazer uma solicitação à API do Spotify
  - [x] Recuperar dados sobre as músicas mais tocadas pelo usuário (endpoint: `GET /v1/me/top/tracks`)
  - [ ] Processar e armazenar esses dados para análise

- [ ] **Analisar os dados do usuário**
  - [ ] Categorizar as músicas por gênero
  - [ ] Analisar o humor ou energia das músicas usando os dados de áudio fornecidos pelo Spotify (ex: danceability, valence)
  - [ ] Identificar padrões de escuta do usuário (ex: horários do dia, dias da semana)

- [ ] **Gerar playlists baseadas na análise**
  - [ ] Criar funções para gerar playlists com base em critérios específicos (ex: gênero, humor, atividade)
  - [ ] Usar o endpoint `POST /v1/users/{user_id}/playlists` para criar novas playlists
  - [ ] Adicionar as músicas selecionadas às playlists recém-criadas

- [ ] **Interface de usuário para selecionar preferências de playlist**
  - [ ] Criar uma interface onde o usuário possa selecionar preferências (ex: gênero favorito, tipo de atividade)
  - [ ] Integrar a interface com as funções de geração de playlists

- [ ] **Testar e ajustar a aplicação**
  - [ ] Testar o aplicativo com diferentes contas de usuário
  - [ ] Ajustar algoritmos de recomendação com base no feedback dos usuários
  - [ ] Corrigir bugs e melhorar a usabilidade

- [ ] **Implantar e compartilhar a aplicação**
  - [ ] Escolher uma plataforma de hospedagem (ex: Heroku, Vercel)
  - [ ] Configurar variáveis de ambiente para proteger credenciais
  - [ ] Compartilhar a aplicação com outros usuários para feedback

