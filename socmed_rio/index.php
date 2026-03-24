<?php include 'views/header.php'; 
    if(isset($_SESSION['aid'])){
        header("location:profile.php");
    }
?>
        
        <div class="registration_form">
              <form action="models/register_account.php" method="POST">  
                  <h1 class="login-title">Signup</h1>
                  <label for="email">Email</label>
                  <input type="email" name="email" id="email" placeholder="rio@gmail.com">
                   <label for="firstname">First Name</label>
                  <input type="text" name="firstname" id="firstname" placeholder="rio">
                   <label for="lastname">Last name</label>
                  <input type="text" name="lastname" id="lastname" placeholder="rio">
                   <label for="password">Password</label>
                  <input type="password" name="password" id="password" placeholder="********">
                   <label for="cpassword">Confirm Password</label>
                   <input type="password" name="cpassword" id="cpassword" placeholder="********">
                   <input type="submit" value="Signup">
              </form>   
        </div>
    <?php include 'views/footer.php'; 
    


