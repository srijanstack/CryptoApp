
let coinimg = document.getElementById('coin-img');
let coinname = document.getElementById('coin-name');
let discrip = document.getElementById('discription');
let rate = document.getElementById('rate');
let markcap = document.getElementById('marketcap');
let curp = document.getElementById('cur');
let symbol = document.getElementById('symbol');
let high = document.getElementById('high');
let supply = document.getElementById('supply');
let gsymbol = document.getElementById('graph-symbol');
let ath = document.getElementById('ath');
let current =  document.getElementById('today');
let high24 =  document.getElementById('24h');
let low24 =  document.getElementById('24l');
let input = document.querySelector('.input input');
let suggest = document.getElementById('suggestions');
let gobtn = document.querySelector('.input button');
let convert = document.getElementById('convert');
let days = document.getElementById('days');
let errordis = document.querySelector('.graph')

let graphdate = 30;

let currency = 'usd';
let cursign = "$";

convert.innerText = '₹';
days.innerText = graphdate;


let globalid;
let coinlist = [];

// graph day button
days.addEventListener('click', () => {
    if(graphdate == 30){
        graphdate = 60;
        days.innerText = 60;
    }
    else if (graphdate == 60){
         graphdate = 90;
        days.innerText = 90;
    }
    else if (graphdate == 90){
         graphdate = 30;
        days.innerText = 30;
    }
     setTimeout(() => drawChart(globalid), 500);
})


// currency converter
convert.addEventListener('click', () => {

    let convID=globalid;
    if(currency === 'usd'){
        currency = 'inr';
        cursign = '₹';
        convert.innerText = '$';
    }

    else if(currency === 'inr'){
    currency = 'usd';
    cursign = "$";
    convert.innerText = '₹';
     }

        if (convID) {
        setTimeout(() => getcoins(convID), 500);
    }
 })

 // decimal logic
function decimal(value) {
    if (value < 1.001) {
        return (value.toFixed(8)); 
    } else {
        return value;
    }
}


//get the search list
async function getsearch(){
    try{
    let response = await fetch (`https://api.coingecko.com/api/v3/coins/markets?vs_currency=${currency}&order=market_cap_desc&per_page=250&page=1&sparkline=false`);
    let list = await response.json();
    coinlist = list;
    search ();
    }
        catch(err) {
        alert(`Can't reach at the moment: ${err.message}`);
            errordis.innerHTML = `
      <p style="color: red; font-weight: bold;">⚠️ Couldn't fetch coin data. Try again later.</p>`
    }
}

// serch logic
function search() {
    let timeout;
   
    input.addEventListener('input', (e)=>{
    clearTimeout(timeout);
        timeout = setTimeout(() => {
        let lowc = e.target.value.toLowerCase();
        let matches = coinlist.filter(
            coin => coin.name.toLowerCase().startsWith(lowc)
    ).slice(0, 5);
    
     console.log(matches);

        suggest.innerHTML = "";

        if(matches.length === 0){
            suggest.style.display = 'none';
         }

        if(lowc == ""){
            suggest.style.display = 'none';
        }

        matches.forEach(coin=> {

            const  items = document.createElement('div');
            const item = document.createElement('span');
            const logo = document.createElement('img');
            const logoContainer = document.createElement('div'); 
            suggest.style.display = "block"; 
            logo.src = coin.image;
            item.textContent = `${coin.name}`;
            logoContainer.appendChild(logo);
            items.appendChild(item);
            items.appendChild(logoContainer);
            suggest.appendChild(items);

            items.addEventListener('click',()=>{
            input.value = coin.name;
            if(coin.id){
            getcoins(coin.id);
            } 
            }

            )
            if(input.value == ""){
                    suggest.style.display = "none"; 
                    return;  
            }
        }
    )

    },500)

    }
    )

    input.addEventListener('keydown', (e)=>{
         let foundCoin = coinlist.find(coin => input.value.toLowerCase() === coin.name.toLowerCase());
        if(e.key == 'Enter'){
              if (foundCoin) {
    getcoins(foundCoin.id);
        }
    else if( input.value.toLowerCase() === ""){
        input.placeholder = "NO VALUE";
    }   
    else {
    console.log("Not in the list");
        }
        }
    })

    gobtn.addEventListener('click', ()=>{
        let foundCoin = coinlist.find(coin => input.value.toLowerCase() === coin.name.toLowerCase());
        let 

    if (foundCoin) {
    getcoins(foundCoin.id);
        }
    else if( input.value.toLowerCase() === ""){
        input.placeholder = "NO VALUE";
    }   
    else {
    console.log("Not in the list");
        }
    })
}


// coin list logic
async function getcoins(id){
    try{
    globalid = id;
    suggest.style.display = 'none';
    let response = await fetch(`https://api.coingecko.com/api/v3/coins/${id}`);
    let coin = await response.json();
    display(coin);
    }
            catch(err) {
        alert(`Can't reach at the moment: ${err.message}`);
            errordis.innerHTML = `
      <p style="color: red; font-weight: bold;">⚠️ Couldn't fetch coin data. Try again later.</p>`
    }
}



// graph
async function drawChart(id) {
    try {
        const response = await fetch(`https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=${currency}&days=${graphdate}&interval=daily`);
        const data = await response.json();

        const prices = data.prices.map(price => price[1]); 
        const times = data.prices.map(price => {
            const date = new Date(price[0]);
         return `${date.getDate()}/${date.getMonth() + 1}`;
        });

        if (window.myChart instanceof Chart) {
            window.myChart.destroy();
        }

        const ctx = document.getElementById("myChart").getContext("2d");

        window.myChart = new Chart(ctx, {
            type: "line",
            data: {
                labels: times,
                datasets: [{
                    label: `7 day Price Chart - ${id.toUpperCase()}`,
                    data: prices,
                    borderColor: "#00bcd4",
                    backgroundColor: "rgba(0, 188, 212, 0.2)",
                    fill: true,
                    tension: 0.3,
                    pointRadius: 0
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { display: false },
                },
                scales: {
                    y: {
                        beginAtZero: false
                    }
                }
            }
        });
    } catch (err) {
          alert(`Can't reach at the moment: ${err.message}`);
            errordis.innerHTML = `
      <p style="color: red; font-weight: bold;">⚠️ Couldn't fetch coin data. Try again later.</p>`
    }
}



//display
function display(coin){

    //basic-info
    coinimg.src = coin.image.small;
    coinname.innerText = coin.name;
    symbol.innerText = "Symbol: " + coin.symbol;
    curp.innerText = "Current Price: " + `${cursign}` + decimal(coin.market_data.current_price[currency]).toLocaleString(currency === 'inr' ? 'en-IN' : 'en-US');
    markcap.innerText = "Market Cap: " + `${cursign}`+ decimal(coin.market_data.market_cap[currency]).toLocaleString(currency === 'inr' ? 'en-IN' : 'en-US')
    rate.innerText = "Last 7 days: " + (coin.market_data.price_change_percentage_7d_in_currency[currency]>= 0 ? '+' : '') + `${coin.market_data.price_change_percentage_7d_in_currency[currency].toFixed(2) + '%'}`;
    supply.innerText = "Total Issues: " + coin.developer_data.total_issues.toLocaleString(currency === 'inr' ? 'en-IN' : 'en-US');

    let tochange = `${(coin.market_data.price_change_24h_in_currency[currency] >= 0 ? '+' : '')}` + coin.market_data.price_change_24h_in_currency[currency].toLocaleString(currency === 'inr' ? 'en-IN' : 'en-US');
    high.innerText = "Highest Today: " + `${cursign}` + decimal(coin.market_data.high_24h[currency]).toLocaleString(currency === 'inr' ? 'en-IN' : 'en-US') + '('+`${tochange}`+')';

    let rawDesc = coin.description.en || '';
    let cleanDesc = rawDesc.replace(/<\/?[^>]+(>|$)/g, "");
    discrip.innerText = cleanDesc.split(/\s+/).slice(0, 20).join(' ') + `${"..."}`;
    
    //Graph
    gsymbol.innerText = coin.symbol;
    ath.innerText = "All Time High:  " + `${cursign}`  + decimal(coin.market_data.ath[currency]).toLocaleString(currency === 'inr' ? 'en-IN' : 'en-US');
    current.innerText = "Current Value: " + `${cursign}` + decimal(coin.market_data.current_price[currency]).toLocaleString(currency === 'inr' ? 'en-IN' : 'en-US');
    high24.innerText = "Higest 24 hour: "+ `${cursign}` + decimal(coin.market_data.high_24h[currency]).toLocaleString(currency === 'inr' ? 'en-IN' : 'en-US');
    low24.innerText =  "Lowest 24 hour: " + `${cursign}` + decimal(coin.market_data.low_24h[currency]).toLocaleString(currency === 'inr' ? 'en-IN' : 'en-US');
    setTimeout(()=>{drawChart(globalid)},300);
}


//calls
window.onload = async function () {
    try{
    await getcoins('bitcoin');
    await getsearch();
    }
    catch{
           alert(`Can't reach at the moment: ${err.message}`);
            errordis.innerHTML = `
      <p style="color: red; font-weight: bold;">⚠️ Couldn't fetch coin data. Try again later.</p>`
    }
};




