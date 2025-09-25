async function getLoginDataAndValidate() {
    return await getLoginData(); // Need to return and await the result

    async function getLoginData() { // Make this async
        const username = localStorage.getItem('username');
        const apiKey = localStorage.getItem('apiKey');

        if (!username || !apiKey) {
            window.location.href = 'login.html';
            return; // Add return statement
        }

        const val = await validate_user(username, apiKey); // Need to await this
        console.log(val);

        if (val === 'false') {
            localStorage.clear();
            window.location.href = 'login.html';
            return; // Add return statement
        }

        return { username, apiKey }; // Simplified object return
    }

    async function validate_user(user, apiKey) {
        try {
            const response = await fetch('https://ientrada.raccoon-ai.io/api/login_site_admin', {
                method: 'POST',
                headers: {
                    'API': apiKey.toString(),
                    'user': user.toString()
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