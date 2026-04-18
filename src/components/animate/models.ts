export type AnimateItems = {
    animate_items:AnimateItem[]
}

export type AnimateItem = {
    id:number,
    name:string,
    description:string,
    year:string,
    tags:string[],
    state:string,
    num:number,
}

export type SubscribeInfo = {
    id:number,
    name:string,
    description:string,
    time:string,
    version:number,
}