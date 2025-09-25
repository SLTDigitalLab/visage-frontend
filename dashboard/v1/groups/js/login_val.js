async function getLoginDataAndValidate() {
    return await getLoginData(); // Need to return and await the result

    async function getLoginData() { // Make this async
        const token = localStorage.getItem('token');

        if (!token) {
            window.location.href = 'login.html';
            return; // Add return statement
        }

        const val = await validate_user(token); // Need to await this
        console.log(val);

        if (val === 'false') {
            localStorage.clear();
            window.location.href = 'login.html';
            return; // Add return statement
        }

        return { token }; // Simplified object return
    }

    async function validate_user(token) {
        try {
            const response = await fetch('https://ientrada.raccoon-ai.io/api/login_group_val', {
                method: 'POST',
                headers: {
                    'token': token.toString()
                },
                mode: 'cors'
            });

            const data = await response.json();

            return data['login'] ? 'true' : 'false'; // Simplified return
        } catch (error) {
            console.error('Error:', error);
            return 'false'; // Add error case return
        }
    }
}

function logout() {
    localStorage.clear();
    window.location.href = 'login.html';
}