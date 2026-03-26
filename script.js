// script.js
function initMap() {
  if (!navigator.geolocation) {
    alert("Your browser does not support Geolocation");
    return;
  }

  navigator.geolocation.getCurrentPosition(position => {
    const userLocation = {
      lat: position.coords.latitude,
      lng: position.coords.longitude
    };

    const map = new google.maps.Map(document.getElementById("map"), {
      center: userLocation,
      zoom: 15
    });

    new google.maps.Marker({
      position: userLocation,
      map: map,
      title: "You are here!"
    });

    new google.maps.Circle({
      center: userLocation,
      radius: position.coords.accuracy,
      map: map,
      fillColor: "#00F",
      fillOpacity: 0.2,
      strokeColor: "#00F",
      strokeOpacity: 0.5
    });

    // Calculate distance in meters
    function getDistance(lat1, lng1, lat2, lng2) {
      const R = 6371e3;
      const φ1 = lat1 * Math.PI / 180;
      const φ2 = lat2 * Math.PI / 180;
      const Δφ = (lat2 - lat1) * Math.PI / 180;
      const Δλ = (lng2 - lng1) * Math.PI / 180;

      const a = Math.sin(Δφ/2)**2 + Math.cos(φ1)*Math.cos(φ2)*Math.sin(Δλ/2)**2;
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

      return R * c;
    }

    const searchInput = document.getElementById("search");

    function loadShops(filter="") {
      fetch(`http://127.0.0.1:8000/api/coffee_shops/?lat=${userLocation.lat}&lng=${userLocation.lng}`)
        .then(res => res.json())
        .then(data => {
          let shops = data.shops;

          // Compute distance
          shops.forEach(shop => {
            shop.distance = getDistance(userLocation.lat, userLocation.lng, shop.lat, shop.lng);
            shop.name = shop.name || "Unnamed Cafe";
          });

          // Filter by search
          if (filter) {
            shops = shops.filter(shop => shop.name.toLowerCase().includes(filter.toLowerCase()));
          }

          // Sort by distance and pick top 5
          shops.sort((a, b) => a.distance - b.distance);
          shops = shops.slice(0, 5);

          // Clear previous markers
          if (window.coffeeMarkers) {
            window.coffeeMarkers.forEach(m => m.setMap(null));
          }
          window.coffeeMarkers = [];

          const markers = [];

          shops.forEach(shop => {
            const marker = new google.maps.Marker({
              position: { lat: shop.lat, lng: shop.lng },
              map: map,
              title: shop.name
            });

            const infoWindow = new google.maps.InfoWindow({
              content: `<h3>${shop.name}</h3><p>${Math.round(shop.distance)} meters away</p>`
            });

            marker.addListener("click", () => infoWindow.open(map, marker));
            markers.push(marker);
            window.coffeeMarkers.push(marker);
          });

          // Marker clustering
          if (window.cluster) window.cluster.clearMarkers();
          window.cluster = new markerClusterer.MarkerClusterer({ map, markers });
        })
        .catch(err => console.error("Failed to fetch coffee shops:", err));
    }

    loadShops();

    // Filter input listener
    if (searchInput) {
      searchInput.addEventListener("input", e => {
        loadShops(e.target.value);
      });
    }

  }, () => {
    alert("Geolocation failed. Using default location.");
  });
}