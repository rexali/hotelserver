
interface Filter {
    amenities: string;
    bathrooms: number;
    name: string;
    checkIn: string;
    checkOut: string;
    location: string;
    minPrice: number;
    maxPrice: number;
    price: Array<number>;
    type: string;
    bedrooms: number;
    availability: boolean;
    hostelId: string;
}

export function getFilteredRooms(filter: Omit<Partial<Filter>, 'minPrice' | 'maxPrice'>, rooms: Array<any>) {

    if (filter?.availability === true) {
        rooms?.filter(room => room?.availability === Boolean(filter?.availability))
    }

    if (filter?.checkOut) {
        const _checkOut = filter?.checkOut;
        rooms?.filter(room => new Date(_checkOut) > new Date(room?.Bookings.checkIn))
    }

    if (filter?.checkIn) {
        const _checkIn = filter?.checkIn;
        rooms?.filter(room => new Date(_checkIn) > new Date(room?.Bookings.checkOut))
    }

    if ((filter?.type)) {
        rooms?.filter(room => room.type === filter?.type);
    }

    if (filter?.bedrooms) {
        rooms?.filter(room => (room.bedrooms === filter?.bedrooms))
    }

    if (filter?.bathrooms) {
        rooms?.filter(room => (room.bedrooms === filter?.bedrooms))
    }

    if (filter?.amenities?.split('').length) {
        let _amenities=filter?.amenities?.split('');
        rooms?.filter(room => (_amenities || []).some(amenity => room.amenities.includes(amenity)))
    }

    // if (filter?.maxPrice && filter.minPrice >= 0) {
    //     rooms?.filter(room => room.price >= filter?.minPrice && room.price <= filter?.maxPrice)
    // }

    return rooms;
}