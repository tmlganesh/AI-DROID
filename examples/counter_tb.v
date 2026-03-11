// Testbench for counter module
module counter_tb;

reg clk;
reg reset;
reg enable;
wire [3:0] count;

// Instantiate the counter
counter uut (
    .clk(clk),
    .reset(reset),
    .enable(enable),
    .count(count)
);

// Clock generation
always #5 clk = ~clk;

initial begin
    // Initialize VCD dump
    $dumpfile("dump.vcd");
    $dumpvars(0, counter_tb);
    
    // Initialize signals
    clk = 0;
    reset = 1;
    enable = 0;
    
    // Release reset after 10 time units
    #10 reset = 0;
    
    // Enable counter
    #10 enable = 1;
    
    // Let it count for several cycles
    #100;
    
    // Disable counter
    enable = 0;
    #20;
    
    // Re-enable
    enable = 1;
    #50;
    
    // Test reset during operation
    #10 reset = 1;
    #10 reset = 0;
    
    #50 $finish;
end

// Monitor changes
initial begin
    $monitor("Time: %0t, Reset: %b, Enable: %b, Count: %d", 
             $time, reset, enable, count);
end

endmodule
