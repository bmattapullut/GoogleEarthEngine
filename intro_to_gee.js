// Use for comments
/* writing multi-comment line */

print ('Hello World')
print ('Hello World 2')

//save file - can add a comment just like git commit
//save with desciption is like git commit with message 
//types of variables ('string - words'), ('123 - numerical')

print (42);

var the_answer = 42; //setting up a variable, also have to add var in front so that java knows that it is a variable name
print (the_answer); //numerical variable

var name_person = 'brihatee';
print (name_person); //string variable

// google engine needs to have a ; at the end of each code line

var cities = ['Brisbane', 'Sydney', 'Adelaide']; //[] is a list
print (cities);

// in list must have same variables e.g only numerical or string
// but in dictionary can have different variables

var cityData = {
  'city': 'brisbane',
  'coords': [-12.1, 37.7],
  'population': 20000
}; //dictionary
print (cityData); // this is using chrome 

//Get Earth Engine Working
var a = 1;
var b = 2;
print (a+b); // this is using javascript

//this is using google engine 
var c = ee.Number(1);
var d = ee.Number(2);

var result = c.add(d); //give the data/object (c) first and then the function (add) and what is being done (d) 
print (result);

var yearList = ee.List.sequence(1980,2020,5); //look at the toolbox for the function to use 
print (yearList);

//Looking at spatial data 

