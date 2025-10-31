import request from 'supertest';
import app from '../app.js'; 

describe('Testes de Integração de Usuários', () => {
    
    const testUserData = {
        full_name: "Usuario Teste API",
        document: "12345678901",
        email: "teste.api@email.com",
        password_hash: "hashedpassword123",
        user_type: "common",
        balance: 100.00
    };

    let newUserId;
    
    it('Deve criar um novo usuário e retornar status 201', async () => {
        const response = await request(app)
            .post('/users')
            .send(testUserData)
            .expect('Content-Type', /json/)
            .expect(201);

        expect(response.body).toHaveProperty('success', true);
        expect(response.body).toHaveProperty('message', 'User created successfully.');
        expect(response.body).toHaveProperty('newId');
        
        newUserId = response.body.newId;
    });

    it('Deve buscar um usuário existente pelo ID e retornar status 200', async () => {
        if (!newUserId) {
            throw new Error("Falha na configuração do teste: newUserId não definido.");
        }
        
        const response = await request(app)
            .get(`/users/${newUserId}`)
            .expect('Content-Type', /json/)
            .expect(200);

        expect(response.body).toHaveProperty('id', newUserId);
        expect(response.body).toHaveProperty('full_name', testUserData.full_name);
        expect(response.body).toHaveProperty('email', testUserData.email);

    });

    it('Deve retornar status 404 se o usuário não for encontrado', async () => {
        const nonExistentId = 999999; 
        const response = await request(app)
            .get(`/users/${nonExistentId}`)
            .expect('Content-Type', /json/)
            .expect(404);

        expect(response.body).toHaveProperty('error', 'Usuário não encontrado');
    });

    afterAll(async () => {
        if (newUserId) {
            await request(app)
                .delete(`/users/${newUserId}`)
                .expect(204);
        }
    });

});