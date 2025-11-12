$(document).ready(function (){
    console.log('Is it working?')

$('.cosmic').click(function (){
    $('.nlo').animate({'margin-left':'400px',width:'200px',height:'auto'},2000)
        .animate({'margin-left':'0px',width:'100px',height:'auto'},500)
})


})