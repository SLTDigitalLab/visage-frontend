async function header_make() {
    let user = localStorage.getItem('username');
    let apiKey = localStorage.getItem('apiKey');
    try {
        const response = await fetch('https://ientrada.raccoon-ai.io/api/header_data', {
            method: 'POST',
            headers: {
                'API': apiKey.toString(),
                'user': user.toString()

            },
            mode: 'cors'
        });
        const data = await response.json();

        const spoof = document.getElementById('face_spoof_head');
        const payment_date = document.getElementById('payment_head');

        spoof.textContent = "Face Spoof : " + data.spoof.toString;
        payment_date.textContent = "Payment date : " + data.payment_date.toString;


    } catch (error) {
        console.error('Error:', error);
    }
}
header_make();
console.log("Hello");
