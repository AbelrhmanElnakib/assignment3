var majorityElement = function(nums) {
    const half = nums.length / 2 
    let map = {}
    for(let i = 0 ; i < nums.length;i++){
        const current = nums[i]
        map[current]=(map[current]| 0 ) + 1 
        if (map[current]>half){
            return current
        }
    }
};