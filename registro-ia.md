# Diário de Prompts — Grupo 04 (Diário de Hábitos e Bem-Estar)

**Disciplina:** Informática Aplicada a Web — 3º Ano Técnico em Informática  
**Instituição:** IF Sertão Paraibano — Campus Cajazeiras  
**Integrantes:**
- Integrante 1 (Frente A — Interface e Componentes): Carlos Antônio Abreu de Oliveira
- Integrante 2 (Frente B — Dados e Regras de Negócio): Carlos André de Sousa Júnior
- Integrante 3 (Frente C — Eventos e Persistência): Jéssica Esteffany Olimpio Simão Medeiros

---

## Registro de Consultas à IA

### [IA #01] Tratamento de fuso horário em `Date`
- **Ferramenta:** Gemini
- **Dúvida / Prompt:** Como evitar que `new Date("AAAA-MM-DD")` recue um dia no fuso horário do Brasil (GMT-3)?
- **Resumo da resposta:** Separar a string com `split("-")` e instanciar `new Date(ano, mes - 1, dia)`.
- **Decisão da equipe:** Aceito e aplicado na função `converterDataLocal()` no `app.js`, testado no navegador com a data atual.

### [IA #02] Prevenção contra XSS com template literals
- **Ferramenta:** Gemini
- **Dúvida / Prompt:** Como proteger a função-componente `criarCardRegistro()` contra injeção de tags HTML como `<b>teste</b>` ao usar `innerHTML`?
- **Resumo da resposta:** Criar a função `escaparHTML(texto)` substituindo `&`, `<`, `>`, `"` e `'` antes de interpolar qualquer campo digitado pelo usuário.
- **Decisão da equipe:** Aceito e testado no Caça-Bugs inserindo `<b>teste</b>` no campo de anotação.

---

## Checklist de Autoria e Revisão da Equipe
- [X] Todos os integrantes leram e testaram o código no navegador.
- [X] Testamos recarregar a página com `F5` (persistência no `localStorage`).
- [X] Testamos comentar o `event.stopPropagation()` e observamos o vazamento do clique no Console.
- [X] Testamos inserir `<b>teste</b>` e campos vazios no formulário.