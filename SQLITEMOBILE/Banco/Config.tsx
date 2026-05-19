import * as SQLite from 'expo-sqlite';

// ────────────────────────────────────────────────────────────────────────────
// 🌸 Config.tsx — Banco de dados SQLite com logs de demonstração via console
// ────────────────────────────────────────────────────────────────────────────

// Abre (ou cria) o banco de dados
async function Banco() {
    try {
        console.log('🗄️  [SQLITE] Abrindo banco: DDM2.db');
        const db = await SQLite.openDatabaseAsync('DDM2.db');
        console.log('✅ [SQLITE] Banco de dados aberto com sucesso!');
        return db;
    } catch (error) {
        console.error('❌ [SQLITE] Erro ao abrir banco:', error);
    }
}

// ────────────────────────────────────────────────────────────────────────────
// CREATE TABLE — cria a tabela USUARIO se não existir
async function createTable(db: SQLite.SQLiteDatabase) {
    try {
        console.log('📐 [SQLITE] Executando CREATE TABLE...');
        console.log('   SQL: CREATE TABLE IF NOT EXISTS USUARIO (ID_US INTEGER PRIMARY KEY AUTOINCREMENT, NOME_US VARCHAR(100), EMAIL_US VARCHAR(100))');

        await db.execAsync(`
            PRAGMA journal_mode = WAL;
            CREATE TABLE IF NOT EXISTS USUARIO (
                ID_US  INTEGER PRIMARY KEY AUTOINCREMENT,
                NOME_US VARCHAR(100),
                EMAIL_US VARCHAR(100)
            );
        `);

        console.log('✅ [SQLITE] Tabela USUARIO criada / já existe!');
    } catch (error) {
        console.error('❌ [SQLITE] Erro ao criar tabela:', error);
    }
}

// ────────────────────────────────────────────────────────────────────────────
// INSERT — insere um novo usuário
async function insertUsuario(db: SQLite.SQLiteDatabase, nome: string, email: string) {
    try {
        console.log('➕ [SQLITE] Executando INSERT...');
        console.log(`   SQL: INSERT INTO USUARIO (NOME_US, EMAIL_US) VALUES ('${nome}', '${email}')`);

        const result = await db.runAsync(
            'INSERT INTO USUARIO (NOME_US, EMAIL_US) VALUES (?, ?)',
            nome, email
        );

        console.log('✅ [SQLITE] INSERT concluído!');
        console.log(`   🔑 Novo ID gerado: ${result.lastInsertRowId}`);
        console.log(`   📝 Linhas afetadas: ${result.changes}`);

    } catch (error) {
        console.error('❌ [SQLITE] Erro ao inserir usuário:', error);
    }
}

// ────────────────────────────────────────────────────────────────────────────
// SELECT ALL — retorna todos os usuários
async function selectUsuarios(db: SQLite.SQLiteDatabase) {
    try {
        console.log('🔍 [SQLITE] Executando SELECT...');
        console.log('   SQL: SELECT * FROM USUARIO ORDER BY ID_US DESC');

        const result = await db.getAllAsync('SELECT * FROM USUARIO ORDER BY ID_US DESC');

        console.log(`✅ [SQLITE] SELECT concluído! ${result.length} registro(s) encontrado(s)`);
        if (result.length > 0) {
            console.log('📊 [SQLITE] Dados retornados:');
            result.forEach((row: any) => {
                console.log(`   | ID: ${row.ID_US} | Nome: ${row.NOME_US} | Email: ${row.EMAIL_US} |`);
            });
        } else {
            console.log('   ⚠️  Tabela vazia.');
        }

        return result;
    } catch (error) {
        console.error('❌ [SQLITE] Erro ao buscar usuários:', error);
    }
}

// ────────────────────────────────────────────────────────────────────────────
// SELECT BY ID — retorna um usuário pelo ID
async function selectUsuarioById(db: SQLite.SQLiteDatabase, id: number) {
    try {
        console.log('🔍 [SQLITE] Executando SELECT BY ID...');
        console.log(`   SQL: SELECT * FROM USUARIO WHERE ID_US = ${id}`);

        const result = await db.getFirstAsync('SELECT * FROM USUARIO WHERE ID_US = ?', id);

        if (result) {
            console.log('✅ [SQLITE] Usuário encontrado:');
            console.log(`   | ID: ${(result as any).ID_US} | Nome: ${(result as any).NOME_US} | Email: ${(result as any).EMAIL_US} |`);
        } else {
            console.log(`   ⚠️  Nenhum usuário com ID ${id}`);
        }

        return result;
    } catch (error) {
        console.error('❌ [SQLITE] Erro ao buscar usuário por ID:', error);
    }
}

// ────────────────────────────────────────────────────────────────────────────
// SELECT BY NOME — retorna usuários pelo nome
async function selectUsuarioNome(db: SQLite.SQLiteDatabase, nome: string) {
    try {
        console.log('🔍 [SQLITE] Executando SELECT BY NOME...');
        console.log(`   SQL: SELECT * FROM USUARIO WHERE NOME_US = '${nome}'`);

        const result = await db.getAllAsync('SELECT * FROM USUARIO WHERE NOME_US = ?', nome);

        console.log(`✅ [SQLITE] ${result.length} registro(s) com nome '${nome}'`);
        return result;
    } catch (error) {
        console.error('❌ [SQLITE] Erro ao buscar usuário por nome:', error);
    }
}

// ────────────────────────────────────────────────────────────────────────────
// DELETE — exclui um usuário pelo ID
async function deleteUsuario(db: SQLite.SQLiteDatabase, id: number) {
    try {
        console.log('🗑️  [SQLITE] Executando DELETE...');
        console.log(`   SQL: DELETE FROM USUARIO WHERE ID_US = ${id}`);

        const result = await db.runAsync('DELETE FROM USUARIO WHERE ID_US = ?', id);

        console.log('✅ [SQLITE] DELETE concluído!');
        console.log(`   📝 Linhas afetadas: ${result.changes}`);
    } catch (error) {
        console.error('❌ [SQLITE] Erro ao excluir usuário:', error);
    }
}

// ────────────────────────────────────────────────────────────────────────────
// UPDATE — atualiza nome e email de um usuário
async function updateUsuario(db: SQLite.SQLiteDatabase, id: number, nome: string, email: string) {
    try {
        console.log('✏️  [SQLITE] Executando UPDATE...');
        console.log(`   SQL: UPDATE USUARIO SET NOME_US = '${nome}', EMAIL_US = '${email}' WHERE ID_US = ${id}`);

        const result = await db.runAsync(
            'UPDATE USUARIO SET NOME_US = ?, EMAIL_US = ? WHERE ID_US = ?',
            nome, email, id
        );

        console.log('✅ [SQLITE] UPDATE concluído!');
        console.log(`   📝 Linhas afetadas: ${result.changes}`);
    } catch (error) {
        console.error('❌ [SQLITE] Erro ao atualizar usuário:', error);
    }
}

// ────────────────────────────────────────────────────────────────────────────
// DROP TABLE — apaga a tabela (usar com cuidado!)
async function dropTable(db: SQLite.SQLiteDatabase) {
    console.log('☠️  [SQLITE] Executando DROP TABLE...');
    console.log('   SQL: DROP TABLE IF EXISTS USUARIO');
    await db.execAsync('DROP TABLE IF EXISTS USUARIO');
    console.log('✅ [SQLITE] Tabela USUARIO excluída!');
}

// ────────────────────────────────────────────────────────────────────────────
export {
    Banco, createTable, insertUsuario, selectUsuarios,
    selectUsuarioById, selectUsuarioNome, deleteUsuario,
    updateUsuario, dropTable
};
