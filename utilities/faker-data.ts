import { faker } from '@faker-js/faker';

export function generateUser() {

    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();

    return {
        firstName,
        lastName,
        email: `qa_${faker.string.uuid()}@example.com`,
        telephone: faker.string.numeric(10),
        password: 'Test@12345'
    };
}
