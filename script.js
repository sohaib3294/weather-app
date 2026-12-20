document.getElementById('f').addEventListener('submit',async e=>{
 e.preventDefault();const city=document.getElementById('city').value.trim();const out=document.getElementById('out');out.textContent='Loading...';
 try{const g=await(await fetch('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(city)+'&count=1')).json();
 if(!g.results)throw new Error('City not found');const{latitude,longitude,name,country}=g.results[0];
 const w=await(await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m,relative_humidity_2m`)).json();
 out.innerHTML=`<h2>${name}, ${country}</h2><p>🌡 ${w.current.temperature_2m}°C</p><p>💧 Humidity ${w.current.relative_humidity_2m}%</p><p>💨 Wind ${w.current.wind_speed_10m} km/h</p>`;
 }catch(err){out.textContent=err.message;}
});
