// One order needs one kurta, one diya and one set of lights.
// The lights are the only scarce item. All costs are INR.
function plan(orders, hours, reserve, fixed = false) {
  const integer = Number.isInteger;
  if (![orders,hours,reserve].every(integer) || orders<4 || orders>16 ||
      hours<5 || hours>12 || reserve<0 || reserve>10) throw new RangeError('Invalid scenario');
  const gap = orders - 4;
  const base = orders * 60 + gap * 80;
  const capacity = Math.min(10 - reserve, gap);
  let move = 0, cost = base;
  if (!fixed && hours >= 6) {
    for (let q = 1; q <= capacity; q++) {
      const total = orders * 60 + 90 + 10 * q + (gap-q)*80;
      if (total < cost) { cost = total; move = q; }
    }
  }
  const split = gap - move;
  const reason = !gap ? 'local' : fixed ? 'fixed' : hours < 6 ? 'deadline' :
                 !capacity ? 'reserve' : !move ? 'cost' : 'transfer';
  return {orders,hours,reserve,base,cost,gap,move,split,capacity,reason,
    parcels: orders + split, saving: base - cost, eta: move ? 6 : split ? 5 : 2,
    local: orders * 60, transfer: move ? 90 + move * 10 : 0, express: split * 80,
    // Opening, incoming, outgoing, sold, closing
    stock: [[40,0,0,split,40-split],[10,0,move,0,10-move],[4,move,0,4+move,0]]
  };
}
if (typeof module !== 'undefined') module.exports = plan;
