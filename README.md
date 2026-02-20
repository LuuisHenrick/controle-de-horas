# ⏰ Controle de Horas

Sistema web para controle de horas extras, faltas de registro de ponto e banco de horas, com duas perspectivas: **Funcionário** (registra) e **Gestor** (aprova/rejeita + relatórios).

## 🚀 Stack

- **React 19** + **TypeScript** + **Vite 7**
- **localStorage** para persistência
- **Lucide React** para ícones
- **xlsx** + **jsPDF** para exportação
- **date-fns** para formatação de datas

## 📋 Funcionalidades

### Funcionário
- Dashboard com resumo (pendentes, aprovados, rejeitados)
- Novo registro: hora extra, falta de ponto, banco de horas
- Upload de anexo (comprovante)
- Histórico das próprias solicitações

### Gestor
- Dashboard geral com cards de resumo
- Aprovação/Rejeição de solicitações com comentários
- Gerenciamento de funcionários (CRUD)
- Relatórios com 3 visões:
  - Horas por Funcionário
  - Breakdown por Status
  - Histórico Detalhado
- Filtros por período, tipo, status, funcionário
- Exportação Excel (.xlsx) e PDF

## 🔐 Credenciais

| Perfil | Usuário | Senha |
|--------|---------|-------|
| Gestor | `admin` | `admin123` |
| Funcionário | `joao.silva` | `123456` |

## 🛠️ Como Rodar

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # Build produção
```

## 📄 Licença

MIT
