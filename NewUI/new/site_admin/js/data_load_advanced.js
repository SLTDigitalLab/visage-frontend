// Declare data in a higher scope
let data_dash;
let username = localStorage.getItem('username');
let apiKey = localStorage.getItem('apiKey');

// Define an async function to fetch data and call the callback
async function fetchDataAndRender(callback, emp_id) {
    console.log(emp_id);
    try {
        const response = await fetch('https://ientrada.raccoon-ai.io/api/client', {
            method: 'POST',
            headers: {
                API: apiKey,
                user: username,
                other: "advanced",
                client: emp_id
            },
            mode: 'cors'
        });
        const data_reg = await response.json();
        data_dash = data_reg;
        // Call the callback function with the loaded data
        if (callback && typeof callback === 'function') {
            callback(data_dash);
        }
    } catch (error) {
        console.error('Error fetching or processing data:', error);
    }
}

