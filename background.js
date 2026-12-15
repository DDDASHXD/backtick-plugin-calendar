({response})=>response.slice(0,25).map(({date,title})=>({collection:"events",data:{date,title}}))
