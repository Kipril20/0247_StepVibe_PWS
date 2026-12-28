const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'StepVibe REST API',
      version: '2.0.0',
      description:
        'Backend REST API untuk aplikasi StepVibe (Pelacak Langkah, Pengingat Harian, Lencana Pencapaian, dan Tantangan Jalan Kaki). Dibangun dengan Express.js, PostgreSQL, Sequelize ORM, JWT Auth, dan Swagger OpenAPI.',
    },
    servers: [
      {
        url: process.env.BASE_URL || 'http://localhost:3000',
        description: 'Active Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Masukkan JWT Access Token dengan format: Bearer <token>',
        },
      },
    },
  },
  apis: [path.join(__dirname, '../routes/*.js').replace(/\\/g, '/')],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
