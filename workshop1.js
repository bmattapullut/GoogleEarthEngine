//Visualising

// 1.Set up map
Map.setOptions('SATELLITE');
Map.setCenter(174.0638,-39.28,11); 
/*shows a protected area where the green is darker - mountain area
but the protected area was just mapped using a map point and circle
laziest form of protected area */

//Visualising an image
//SRTM - shuttle radar topography mission 
var srtm = ee.Image("CGIAR/SRTM90_V4");
print(srtm); //using the data type image and no longer geometry
Map.addLayer(srtm, {palette: ['black', 'grey', 'blue', 'lime', 'orange', 'yellow'], min:0, max:3000}) ;
//the image was grey without saying the min and max, min and max with a palette builds a colour scheme
//using coolors website and use the css to copy paste in the colour palette


// Visualing Feature Collection
var wdpa = ee.FeatureCollection("WCMC/WDPA/current/polygons")
Map.addLayer(wdpa, {color: 'yellow'}, 'wdpa') 
//shows the protected area boundary
