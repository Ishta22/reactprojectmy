function ProductCard(props) {
    return (
      <div>
        <img src={props.image} width="200" />
  
        <h3>{props.name}</h3>
  
        <p>${props.price}</p>
  
        <button>Add to Cart</button>
      </div>
    );
  }
  
  export default ProductCard;