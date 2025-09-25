<?php

if (isset($_GET['amount']) && isset($_GET['item'])) {
    $amount = floatval($_GET['amount']);
    $item = $_GET['item'];
} else {
    die("Amount or item not specified");
}
$merchant_id = "1227858";
$order_id = uniqid();
$merchant_secret= "MzQ5MTIxNjQyMzMyNDY4MzEzMDMzMjU3NzA5NTg4MjEzNTM3NTQyMg==";
$currency="LKR";

$hash = strtoupper(
    md5(
        $merchant_id . 
        $order_id . 
        number_format($amount, 2, '.', '') . 
        $currency .  
        strtoupper(md5($merchant_secret)) 
    ) 
);

$array=[];
$array['amount']=$amount;
$array['merchant_id']=$merchant_id;
$array['order_id']=$order_id;
$array['currency']=$currency;
$array['hash']=$hash;
$array['first_name']="saman";
$array['last_name']="kumara";
$array['email']="samankumara@gmail.com";
$array['phone']="0771234567";
$array['address']="No.1, Galle Road";
$array['city']="Colombo";
$array['item']=$item;

$jsonObj= json_encode($array);

echo $jsonObj;
?>
