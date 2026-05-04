const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const app = express();

// --- CONFIGURAÇÕES ---
app.use(express.json());
app.use(cors()); // Permite a comunicação entre o front e o back em ambientes diferentes

// Chave para criptografia do Token
const CHAVE_SECRETA = "segredo_super_seguro_da_glap_2025"; 

// --- CONEXÃO BANCO DE DADOS ---
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // Insira sua senha do MySQL aqui se houver
    database: 'glap_db',
    multipleStatements: true // Necessário para transações complexas
});

db.connect((err) => {
    if (err) {
        console.error('❌ Erro ao conectar no MySQL:', err.message);
        return;
    }
    console.log('✅ Banco de dados G-LAP conectado com sucesso!');
});

// --- MIDDLEWARE DE AUTENTICAÇÃO ---
// Esta função valida se o cliente está logado antes de permitir certas ações
function verificarToken(req, res, next) {
    const token = req.headers['authorization']; 
    
    if (!token) {
        return res.status(401).json({ erro: "Acesso negado. Por favor, faça login." });
    }

    jwt.verify(token, CHAVE_SECRETA, (err, decoded) => {
        if (err) {
            return res.status(403).json({ erro: "Sessão expirada ou inválida." });
        }
        // Extrai o ID do cliente do token decodificado
        req.id_cliente_logado = decoded.id_cliente;
        next();
    });
}

// ============================================================
// ROTAS DE PRODUTOS
// ============================================================

// 1. Listar todos os produtos (usado na index.html)
app.get('/api/produtos', (req, res) => {
    const query = 'SELECT * FROM produtos';
    db.query(query, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ erro: "Erro ao buscar a lista de produtos." });
        }
        res.json(results);
    });
});

// 2. Buscar um produto específico por ID (usado na produtoSelecionado.html)
app.get('/api/produtos/:id', (req, res) => {
    const { id } = req.params;
    const query = 'SELECT * FROM produtos WHERE id = ?';
    db.query(query, [id], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ erro: "Erro ao buscar detalhes do produto." });
        }
        if (results.length === 0) {
            return res.status(404).json({ erro: "Produto não encontrado." });
        }
        res.json(results[0]);
    });
});

// ============================================================
// ROTAS DE CLIENTES E AUTENTICAÇÃO
// ============================================================

// 3. Cadastro de novos clientes
app.post('/api/clientes', async (req, res) => {
    const { nome, email, senha } = req.body;
    
    try {
        // Criptografa a senha antes de salvar
        const senhaHash = await bcrypt.hash(senha, 10);
        const query = 'INSERT INTO clientes (nome_completo, email, senha_hash) VALUES (?, ?, ?)';
        
        db.query(query, [nome, email, senhaHash], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ mensagem: "Este e-mail já está cadastrado." });
                }
                return res.status(500).json({ mensagem: "Erro ao realizar cadastro." });
            }
            res.status(201).json({ mensagem: "Cadastro realizado com sucesso!" });
        });
    } catch (error) {
        res.status(500).json({ mensagem: "Erro interno no processamento." });
    }
});

// 4. Login de clientes
app.post('/api/login', (req, res) => {
    const { email, senha } = req.body;
    
    const query = 'SELECT * FROM clientes WHERE email = ?';
    db.query(query, [email], async (err, results) => {
        if (err) return res.status(500).json({ mensagem: "Erro no servidor." });
        
        if (results.length === 0) {
            return res.status(401).json({ mensagem: "E-mail ou senha incorretos." });
        }

        const cliente = results[0];
        const senhaCorreta = await bcrypt.compare(senha, cliente.senha_hash);

        if (!senhaCorreta) {
            return res.status(401).json({ mensagem: "E-mail ou senha incorretos." });
        }

        // Cria o Token JWT para manter a sessão
        const token = jwt.sign(
            { id_cliente: cliente.id }, 
            CHAVE_SECRETA, 
            { expiresIn: '3h' } // Expira em 3 horas
        );

        res.json({
            mensagem: "Login bem-sucedido!",
            cliente: cliente.nome_completo,
            token: token
        });
    });
});

// 5. Redefinição de senha (Esqueci a senha)
app.put('/api/clientes/reset-senha', async (req, res) => {
    const { email, novaSenha } = req.body;
    try {
        const novaSenhaHash = await bcrypt.hash(novaSenha, 10);
        const query = 'UPDATE clientes SET senha_hash = ? WHERE email = ?';
        db.query(query, [novaSenhaHash, email], (err, result) => {
            if (err) return res.status(500).json({ mensagem: "Erro ao atualizar senha." });
            if (result.affectedRows === 0) return res.status(404).json({ mensagem: "E-mail não encontrado." });
            res.json({ mensagem: "Senha atualizada com sucesso!" });
        });
    } catch (e) {
        res.status(500).json({ mensagem: "Erro interno." });
    }
});

// ============================================================
// ROTAS DE PEDIDOS (PROTEGIDAS)
// ============================================================

// 6. Finalizar Pedido com Transação (Tudo ou Nada)
app.post('/api/pedidos', verificarToken, (req, res) => {
    const { carrinho, valor_total, metodo_pagamento } = req.body;
    const cliente_id = req.id_cliente_logado;

    if (!carrinho || carrinho.length === 0) {
        return res.status(400).json({ erro: "O carrinho está vazio." });
    }

    // Inicia transação para garantir que o pedido e os itens sejam salvos juntos
    db.beginTransaction((err) => {
        if (err) return res.status(500).json({ erro: "Erro ao processar transação." });

        // A. Inserir na tabela 'pedidos'
        const sqlPedido = 'INSERT INTO pedidos (cliente_id, valor_total, metodo_pagamento, status) VALUES (?, ?, ?, "Pendente")';
        db.query(sqlPedido, [cliente_id, valor_total, metodo_pagamento], (err, result) => {
            if (err) {
                return db.rollback(() => res.status(500).json({ erro: "Erro ao registrar o pedido principal." }));
            }

            const id_pedido = result.insertId;

            // B. Preparar os itens do carrinho
            const valoresItens = carrinho.map(item => [
                id_pedido, 
                item.id, 
                item.qty, 
                item.price
            ]);

            // C. Inserir na tabela 'itens_pedido'
            const sqlItens = 'INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, preco_unitario) VALUES ?';
            db.query(sqlItens, [valoresItens], (err) => {
                if (err) {
                    return db.rollback(() => res.status(500).json({ erro: "Erro ao registrar itens do pedido." }));
                }

                // D. Finalizar e confirmar transação
                db.commit((err) => {
                    if (err) {
                        return db.rollback(() => res.status(500).json({ erro: "Erro ao confirmar pedido." }));
                    }
                    res.status(201).json({
                        mensagem: "Pedido confirmado!",
                        id_pedido: id_pedido
                    });
                });
            });
        });
    });
});

app.get('/api/produtos', (req, res) => {
    // Adicionei o ORDER BY id ASC para manter a ordem sempre igual
    const query = 'SELECT * FROM produtos ORDER BY id ASC'; 
    db.query(query, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ erro: "Erro ao buscar a lista de produtos." });
        }
        res.json(results);
    });
});

app.use('/assets', express.static('assets'));

// --- INICIALIZAÇÃO DO SERVIDOR ---
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`--------------------------------------------------`);
    console.log(`🚀 SERVIDOR G-LAP INFORMÁTICA ATIVO`);
    console.log(`🔗 Endpoint: http://localhost:${PORT}`);
    console.log(`--------------------------------------------------`);
});